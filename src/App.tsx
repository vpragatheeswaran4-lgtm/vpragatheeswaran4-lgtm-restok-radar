import React, { useState, useEffect } from 'react';
import { ShoppingBag, Package, Truck, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { signInWithPopup, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from './lib/firebase';
import { CustomerView } from './components/CustomerView';
import { WarehouseView } from './components/WarehouseView';
import { SupplierView } from './components/SupplierView';
import { INITIAL_PRODUCTS, INITIAL_REQUESTS } from './data';
import { Product, RestockRequest, AuditLog } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'customer' | 'warehouse' | 'supplier'>('customer');
  const [isDark, setIsDark] = useState(false);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [requests, setRequests] = useState<RestockRequest[]>(INITIAL_REQUESTS);
  
  const [isStaffLogin, setIsStaffLogin] = useState(false);
  const [selectedStaffRole, setSelectedStaffRole] = useState<'warehouse' | 'supplier'>('warehouse');
  
  const [user, loading, error] = useAuthState(auth);
  
  const [userRole, setUserRole] = useState<'customer' | 'warehouse' | 'supplier' | null>(null);

  // Only sync to/from Firestore if user is logged in
  useEffect(() => {
    if (!user) {
      setUserRole(null);
      return;
    }
    
    // Check and create/update user doc
    const fetchUserRole = async () => {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setUserRole(userDoc.data().role as any);
      } else {
        const newRole = 'customer';
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName || 'Unknown',
          email: user.email || '',
          role: newRole,
          createdAt: new Date().toISOString()
        });
        setUserRole(newRole);
      }
    };
    fetchUserRole();

    // Seed mock data if collections are empty (for prototype demo)
    const seedData = async () => {
      const pDoc = await getDoc(doc(db, 'products', INITIAL_PRODUCTS[0].id));
      if (!pDoc.exists()) {
        INITIAL_PRODUCTS.forEach(p => setDoc(doc(db, 'products', p.id), p));
      }
      const rDoc = await getDoc(doc(db, 'requests', INITIAL_REQUESTS[0].id));
      if (!rDoc.exists()) {
        INITIAL_REQUESTS.forEach(r => setDoc(doc(db, 'requests', r.id), r));
      }
    };
    seedData();

    // Listeners
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) {
        setProducts(snap.docs.map(d => d.data() as Product));
      }
    });

    const unsubRequests = onSnapshot(collection(db, 'requests'), (snap) => {
      if (!snap.empty) {
        const sorted = snap.docs.map(d => d.data() as RestockRequest).sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
        setRequests(sorted);
      }
    });

    return () => {
      unsubProducts();
      unsubRequests();
    };
  }, [user]);

  // System theme detection
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDark(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Update HTML class for Tailwind dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const generateId = () => Math.random().toString(36).substring(2, 9);

  const handleRequestRestock = async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product || !user) return;

    const newLog: AuditLog = {
      id: generateId(),
      action: 'Restock requested by Customer',
      timestamp: new Date().toISOString(),
      actor: user.displayName || 'Customer',
      role: 'customer'
    };

    const newRequest: RestockRequest = {
      id: `req_${generateId()}`,
      productId,
      productName: product.name,
      quantity: 50,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      logs: [newLog]
    };

    await setDoc(doc(db, 'requests', newRequest.id), newRequest);
    await setDoc(doc(db, 'products', productId), { ...product, status: 'restocking' });
  };

  const handleApproveRequest = async (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (!request || !user) return;

    const newLog: AuditLog = {
      id: generateId(),
      action: 'Approved by Warehouse Manager',
      timestamp: new Date().toISOString(),
      actor: user.displayName || 'Warehouse',
      role: 'warehouse'
    };

    await setDoc(doc(db, 'requests', requestId), {
      ...request,
      status: 'approved',
      logs: [newLog, ...request.logs]
    });
  };

  const handleDispatchRequest = async (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (!request || !user) return;

    const newLog: AuditLog = {
      id: generateId(),
      action: 'Items dispatched via Freight',
      timestamp: new Date().toISOString(),
      actor: user.displayName || 'Logistics',
      role: 'supplier'
    };

    const etaDate = new Date();
    etaDate.setDate(etaDate.getDate() + 7);

    await setDoc(doc(db, 'requests', requestId), {
      ...request,
      status: 'dispatched',
      eta: etaDate.toISOString(),
      logs: [newLog, ...request.logs]
    });

    const product = products.find(p => p.id === request.productId);
    if (product) {
      await setDoc(doc(db, 'products', product.id), {
        ...product,
        expectedDate: etaDate.toISOString().split('T')[0]
      });
    }
  };

  const tabs = [
    { id: 'customer', icon: ShoppingBag, label: 'Customer' },
    { id: 'warehouse', icon: Package, label: 'Warehouse' },
    { id: 'supplier', icon: Truck, label: 'Supplier' },
  ] as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 text-center">
          <div className="h-16 w-16 bg-indigo-100 dark:bg-indigo-900/50 rounded-2xl mx-auto flex items-center justify-center mb-6">
            <Package className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Restock Radar</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Sign in to manage logistics, view orders, and coordinate supply chains.</p>
          
          <AnimatePresence mode="wait">
            {!isStaffLogin ? (
              <motion.div
                key="customer-login"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <button 
                  onClick={() => signInWithPopup(auth, googleProvider)}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-900 dark:bg-indigo-600 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                  Customer Sign in with Google
                </button>
                <button
                  onClick={() => setIsStaffLogin(true)}
                  className="text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Staff Login (Warehouse & Supplier)
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="staff-login"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-4 text-left">
                  
                  <button 
                    onClick={async () => {
                      const res = await signInWithPopup(auth, googleProvider);
                      if (res.user) {
                        await setDoc(doc(db, 'users', res.user.uid), {
                          uid: res.user.uid,
                          name: res.user.displayName || 'Warehouse Staff',
                          email: res.user.email || '',
                          role: 'warehouse',
                          createdAt: new Date().toISOString()
                        });
                        setUserRole('warehouse');
                      }
                    }}
                    className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-900 dark:bg-slate-700 text-white font-medium rounded-xl hover:opacity-90 transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current bg-white rounded-full p-0.5"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                    Sign in as Warehouse (Google)
                  </button>

                  <button 
                    onClick={async () => {
                      const res = await signInWithPopup(auth, googleProvider);
                      if (res.user) {
                        await setDoc(doc(db, 'users', res.user.uid), {
                          uid: res.user.uid,
                          name: res.user.displayName || 'Supplier Staff',
                          email: res.user.email || '',
                          role: 'supplier',
                          createdAt: new Date().toISOString()
                        });
                        setUserRole('supplier');
                      }
                    }}
                    className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-900 dark:bg-slate-700 text-white font-medium rounded-xl hover:opacity-90 transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current bg-white rounded-full p-0.5"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                    Sign in as Supplier (Google)
                  </button>

                  <button
                    onClick={() => setIsStaffLogin(false)}
                    className="text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mt-2 text-center"
                  >
                    Back to Customer Login
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-indigo-500/30">
      
      {/* Theme Toggle FAB */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-3">
        <button 
          onClick={() => signOut(auth)}
          className="p-3 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-lg hover:scale-105 transition-all"
          aria-label="Sign out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        </button>
        <button 
          onClick={() => setIsDark(!isDark)}
          className="p-3 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg hover:scale-105 transition-all"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      {/* Main Content Area */}
      <main className="w-full h-full min-h-screen relative overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            {activeTab === 'customer' && (
              <CustomerView 
                products={products} 
                requests={requests} 
                onRequestRestock={handleRequestRestock} 
              />
            )}
            {activeTab === 'warehouse' && (
              userRole === 'warehouse' ? (
                <WarehouseView 
                  requests={requests} 
                  onApproveRequest={handleApproveRequest} 
                />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
                  <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 text-center">
                    <Package className="h-12 w-12 text-indigo-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Warehouse Access</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">You need warehouse staff credentials to view this page. Please log out and sign in with a staff account.</p>
                    <button onClick={() => signOut(auth)} className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium rounded-xl">Sign Out</button>
                  </div>
                </div>
              )
            )}
            {activeTab === 'supplier' && (
              userRole === 'supplier' ? (
                <SupplierView 
                  requests={requests} 
                  onDispatchRequest={handleDispatchRequest} 
                />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
                  <div className="max-w-md w-full bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 text-center">
                    <Truck className="h-12 w-12 text-indigo-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">Supplier Access</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">You need supplier credentials to view this page. Please log out and sign in with a staff account.</p>
                    <button onClick={() => signOut(auth)} className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium rounded-xl">Sign Out</button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 pb-safe shadow-[0_-4px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.2)]">
        <div className="max-w-md mx-auto px-6 h-20 flex items-center justify-between">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className="relative flex flex-col items-center justify-center w-16 h-full gap-1 outline-none"
              >
                <div className={cn(
                  "p-2.5 rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400" 
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                )}>
                  <Icon className={cn("h-6 w-6 transition-transform", isActive && "scale-110")} />
                </div>
                <span className={cn(
                  "text-[10px] font-semibold transition-colors duration-300",
                  isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                )}>
                  {tab.label}
                </span>
                
                {/* Active Indicator Dot */}
                {isActive && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute -bottom-[2px] w-12 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-t-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
      
    </div>
  );
}
