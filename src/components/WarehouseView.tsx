import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, RestockRequest, DemandData } from '../types';
import { REGION_HEATMAP_DATA, TREND_DATA } from '../data';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Check, Clock, PackageSearch, Mic } from 'lucide-react';
import { cn } from '../lib/utils';

interface WarehouseViewProps {
  requests: RestockRequest[];
  onApproveRequest: (id: string) => void;
}

export function WarehouseView({ requests, onApproveRequest }: WarehouseViewProps) {
  const [isListening, setIsListening] = useState(false);
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const activeRequests = requests.filter(r => r.status !== 'pending' && r.status !== 'delivered');

  const handleVibrate = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([30, 50, 30]);
    }
  };

  const handleVoiceCommand = () => {
    setIsListening(true);
    handleVibrate();
    setTimeout(() => {
      setIsListening(false);
      if (pendingRequests.length > 0) {
        onApproveRequest(pendingRequests[0].id);
      }
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-24 px-4 sm:px-6 pt-6">
      
      {/* Header & Voice */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Operations</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Warehouse & Demand Analytics</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={handleVoiceCommand}
          className={cn(
            "h-12 w-12 rounded-full flex items-center justify-center transition-colors shadow-sm",
            isListening 
              ? "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400 animate-pulse" 
              : "bg-white text-slate-700 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
          )}
        >
          <Mic className="h-5 w-5" />
        </motion.button>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Trend Chart */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4">
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Demand Trend</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total requests over time</p>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ color: '#888', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="demand" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorDemand)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Warehouse Demand Heatmap */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4">
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Demand Hotspots</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Restock volume by warehouse</p>
          </div>
          <div className="flex flex-col gap-3 mt-2">
            {REGION_HEATMAP_DATA.map((region) => (
              <div key={region.region} className="flex items-center gap-3">
                <span className="text-xs font-medium w-24 truncate text-slate-600 dark:text-slate-400">{region.region}</span>
                <div className="flex-grow h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${region.demand}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={cn("h-full rounded-full", region.color)}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 w-8 text-right">{region.demand}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Action Items */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          Action Required
          {pendingRequests.length > 0 && (
            <span className="bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400 py-0.5 px-2 rounded-full text-xs font-bold">
              {pendingRequests.length}
            </span>
          )}
        </h2>
        
        {pendingRequests.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center">
            <Check className="h-8 w-8 text-emerald-500 mb-2" />
            <p className="font-medium text-slate-700 dark:text-slate-300">All caught up!</p>
            <p className="text-sm text-slate-500">No pending restock requests.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence>
              {pendingRequests.map(req => (
                <motion.div 
                  key={req.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, backgroundColor: '#d1fae5' }}
                  className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-white">{req.productName}</h4>
                      <p className="text-xs text-slate-500 mt-1">Requested: {new Date(req.requestedAt).toLocaleString()}</p>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">Qty: {req.quantity} units</p>
                    </div>
                  </div>
                  
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      handleVibrate();
                      onApproveRequest(req.id);
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Check className="h-4 w-4" /> Approve Restock
                  </motion.button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Active Dispatches */}
      {activeRequests.length > 0 && (
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Active Dispatches</h2>
          <div className="flex flex-col gap-3">
            {activeRequests.map(req => (
              <div key={req.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <PackageSearch className="h-5 w-5 text-indigo-500" />
                  <div>
                    <h4 className="font-medium text-sm text-slate-900 dark:text-white">{req.productName}</h4>
                    <p className="text-xs text-slate-500 capitalize">{req.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">ETA</p>
                  <p className="text-xs text-slate-500">{req.eta ? new Date(req.eta).toLocaleDateString() : 'Pending'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
