import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, RestockRequest } from '../types';
import { Bell, Truck, Check, Search, TrendingUp, ShoppingCart, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface CustomerViewProps {
  products: Product[];
  onRequestRestock: (productId: string) => void;
  requests: RestockRequest[];
}

export function CustomerView({ products, onRequestRestock, requests }: CustomerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<{product: Product, quantity: number}[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
    setToastMessage(`${quantity} ${quantity === 1 ? 'item' : 'items'} added. Go to basket to buy.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const checkout = () => {
    // Generate Bill/Receipt
    const date = new Date().toLocaleString();
    let receiptText = `RESTOCK RADAR - RECEIPT\n`;
    receiptText += `Date: ${date}\n`;
    receiptText += `Payment Method: ${paymentMethod === 'credit_card' ? 'Credit Card' : paymentMethod === 'paypal' ? 'PayPal' : 'Bulk Invoice'}\n`;
    receiptText += `--------------------------------------------------\n`;
    
    cart.forEach(item => {
      receiptText += `${item.product.name} (x${item.quantity}) - $${(item.product.price * item.quantity).toFixed(2)}\n`;
    });
    
    receiptText += `--------------------------------------------------\n`;
    receiptText += `TOTAL: $${cartTotal.toFixed(2)}\n`;
    receiptText += `Thank you for your business!\n`;

    // Trigger download
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToastMessage("Payment successful! Receipt downloaded.");
    setTimeout(() => setToastMessage(null), 3000);
    setCart([]);
    setIsCartOpen(false);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto pb-24 px-4 sm:px-6 pt-6 relative">
      
      {/* Header & Search */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Discover</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Find the gear you need, when you need it.</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white border-2 border-white dark:border-slate-900">
                  {cartItemCount}
                </span>
              )}
            </button>
            <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden border border-slate-300 dark:border-slate-600">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">JD</span>
            </div>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
          />
        </div>
      </div>

      {/* Recommended (Simulated) */}
      {searchQuery === '' && (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-800 dark:text-slate-200">
            <TrendingUp className="h-5 w-5 text-indigo-500" /> Frequently Requested Together
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
            {products.slice(0, 3).map(p => (
              <div key={`rec-${p.id}`} className="min-w-[100px] w-[100px] flex-shrink-0 flex flex-col gap-2">
                <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                </div>
                <p className="text-[10px] sm:text-xs font-medium line-clamp-2 dark:text-slate-300 leading-tight">{p.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Catalog</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <AnimatePresence>
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                request={requests.find(r => r.productId === product.id)}
                onRequestRestock={() => onRequestRestock(product.id)}
                onAddToCart={() => addToCart(product)}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Cart Modal / Slide-over */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full sm:w-96 bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-slate-200 dark:border-slate-800"
            >
              <div className="p-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShoppingCart className="h-6 w-6 text-indigo-600" />
                  Your Cart
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <ShoppingCart className="h-16 w-16 mb-4 text-slate-300 dark:text-slate-700" />
                    <p>Your cart is empty.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.product.id} className="flex gap-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <img src={item.product.imageUrl} alt={item.product.name} className="h-16 w-16 object-cover rounded-lg bg-white dark:bg-slate-900" />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-semibold text-sm line-clamp-1">{item.product.name}</h4>
                          <p className="text-xs text-slate-500">${item.product.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-medium bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded">Qty: {item.quantity}</span>
                          <button onClick={() => removeFromCart(item.product.id)} className="text-xs text-red-500 font-medium hover:underline">Remove</button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col gap-4">
                  <div className="flex flex-col gap-2 mb-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Payment Method</label>
                    <select 
                      value={paymentMethod} 
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="paypal">PayPal</option>
                      <option value="bulk_invoice">Local Shop Bulk Invoice</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between font-semibold text-lg">
                    <span>Total:</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <button onClick={checkout} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors shadow-sm">
                    Checkout Now
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-lg font-medium text-sm flex items-center gap-2"
          >
            <Check className="h-4 w-4 text-emerald-400 dark:text-emerald-600" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

const ProductCard: React.FC<{ product: Product, request?: RestockRequest, onRequestRestock: () => void, onAddToCart: (qty: number) => void }> = ({ product, request, onRequestRestock, onAddToCart }) => {
  const isOutOfStock = product.status === 'out-of-stock';
  const isRestocking = product.status === 'restocking' || request !== undefined;
  const [bulkQty, setBulkQty] = useState(1);
  
  const handleVibrate = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      className={cn(
        "relative rounded-2xl overflow-hidden border shadow-sm flex flex-col bg-white dark:bg-slate-800 transition-colors",
        isOutOfStock && !isRestocking ? "border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100" : "border-slate-200 dark:border-slate-700",
        isRestocking && "ring-1 ring-indigo-500/50 border-indigo-200 dark:border-indigo-800"
      )}
    >
      <div className="relative aspect-square bg-slate-100 dark:bg-slate-900 overflow-hidden">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className={cn(
            "w-full h-full object-cover transition-all duration-500",
            (isOutOfStock || isRestocking) && "grayscale opacity-60"
          )}
        />
        
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
          {product.status === 'in-stock' && product.stock > 5 && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400 backdrop-blur-md">
              In Stock
            </span>
          )}
          {product.status === 'in-stock' && product.stock > 0 && product.stock <= 5 && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400 backdrop-blur-md flex items-center gap-1 border border-amber-200 dark:border-amber-800 animate-pulse">
              Low Stock
            </span>
          )}
          {isOutOfStock && !isRestocking && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 backdrop-blur-md">
              Out of Stock
            </span>
          )}
        </div>

        {/* Progress Ring for Restocking */}
        {isRestocking && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px]">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative w-16 h-16 flex items-center justify-center bg-white dark:bg-slate-800 rounded-full shadow-lg"
            >
              <motion.div 
                className="absolute inset-0 rounded-full border-4 border-indigo-500/20 dark:border-indigo-400/20"
              />
              <motion.div 
                className="absolute inset-0 rounded-full border-4 border-indigo-500 dark:border-indigo-400"
                style={{ borderTopColor: 'transparent', borderRightColor: 'transparent' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
              <Truck className="h-6 w-6 text-indigo-500 dark:text-indigo-400" />
            </motion.div>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2 leading-tight">{product.name}</h3>
          <span className="font-medium text-slate-700 dark:text-slate-300">${product.price.toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">{product.category}</p>
          {product.status === 'in-stock' && product.stock > 0 && product.stock <= 5 && (
            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">Only {product.stock} left</span>
          )}
        </div>
        
        <div className="mt-auto">
          {product.status === 'in-stock' && (
            <div className="flex gap-2">
              <input 
                type="number" 
                min="1" 
                max={product.stock}
                value={bulkQty} 
                onChange={(e) => setBulkQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button 
                onClick={() => onAddToCart(bulkQty)}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium text-sm hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
              >
                Add
              </button>
            </div>
          )}
          {isOutOfStock && !isRestocking && (
            <motion.button 
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                handleVibrate();
                onRequestRestock();
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium text-sm border border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors flex items-center justify-center gap-2"
            >
              <Bell className="h-4 w-4" /> Request Restock
            </motion.button>
          )}

          {isRestocking && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-400">
                <span>Restocking...</span>
                <span>ETA: {product.expectedDate || 'Soon'}</span>
              </div>
              <motion.button 
                whileTap={{ scale: 0.97 }}
                onClick={handleVibrate}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors flex items-center justify-center gap-2"
              >
                Pre-order Now
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
