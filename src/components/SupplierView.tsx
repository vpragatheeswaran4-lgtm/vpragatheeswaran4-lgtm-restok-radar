import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RestockRequest } from '../types';
import { Truck, CheckCircle2, History, PackageCheck } from 'lucide-react';
import { cn } from '../lib/utils';

interface SupplierViewProps {
  requests: RestockRequest[];
  onDispatchRequest: (id: string) => void;
}

export function SupplierView({ requests, onDispatchRequest }: SupplierViewProps) {
  const approvedRequests = requests.filter(r => r.status === 'approved');
  const dispatchedRequests = requests.filter(r => r.status === 'dispatched');

  const handleVibrate = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-24 px-4 sm:px-6 pt-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Fulfillment</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Supplier Orders & Audit Trails</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
          <Truck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        </div>
      </div>

      {/* Pending Fulfillment */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          Ready for Dispatch
          {approvedRequests.length > 0 && (
            <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 py-0.5 px-2 rounded-full text-xs font-bold">
              {approvedRequests.length}
            </span>
          )}
        </h2>

        {approvedRequests.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
             <PackageCheck className="h-8 w-8 text-slate-400 mb-2" />
             <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No pending orders to dispatch.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {approvedRequests.map(req => (
                <motion.div 
                  key={req.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white leading-tight">{req.productName}</h4>
                      <p className="text-xs text-slate-500 mt-1">ID: {req.id}</p>
                    </div>
                    <span className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 px-2 py-1 rounded text-xs font-bold">
                      {req.quantity} Units
                    </span>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      handleVibrate();
                      onDispatchRequest(req.id);
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2 mt-auto"
                  >
                    <Truck className="h-4 w-4" /> Dispatch Order
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Audit Trail (Recent Activity) */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <History className="h-5 w-5 text-slate-500" /> Recent Activity Log
        </h2>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="relative border-l-2 border-slate-100 dark:border-slate-700 ml-3 flex flex-col gap-6">
            {dispatchedRequests.flatMap(r => r.logs).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((log, index) => (
              <div key={log.id} className="relative pl-6">
                {/* Timeline Dot */}
                <div className={cn(
                  "absolute -left-[9px] top-1 h-4 w-4 rounded-full border-4 border-white dark:border-slate-800",
                  log.role === 'system' ? 'bg-slate-400' :
                  log.role === 'warehouse' ? 'bg-amber-500' :
                  log.role === 'supplier' ? 'bg-indigo-500' : 'bg-emerald-500'
                )} />
                
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{log.action}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{log.actor}</span>
                    <span>•</span>
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
            
            {dispatchedRequests.length === 0 && (
              <p className="pl-6 text-sm text-slate-500 italic">No recent activity.</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
