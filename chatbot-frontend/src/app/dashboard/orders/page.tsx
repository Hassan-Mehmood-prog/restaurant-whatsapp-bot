"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const data = await fetchAPI("/orders");
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    await fetchAPI(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus })
    });
    loadOrders();
  };

  if (loading) return <div className="text-zinc-400 animate-pulse">Loading orders...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-400">Live Orders</h2>
          <p className="text-zinc-500 mt-1">Manage incoming WhatsApp orders</p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-full text-sm font-medium border border-emerald-500/20">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span>Live Syncing</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {orders.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900 rounded-xl border border-zinc-800">
            <span className="text-4xl mb-4 block">🎧</span>
            <p className="text-zinc-500 text-lg">It's quiet. No active orders right now.</p>
          </div>
        ) : orders.map(order => (
          <div key={order._id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <span className="font-mono text-xs text-zinc-500">#{order._id.slice(-6)}</span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                  order.status === 'PREPARING' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                  order.status === 'READY' ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' :
                  order.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                  'bg-zinc-800 text-zinc-400 border-zinc-700'
                }`}>
                  {order.status}
                </span>
              </div>
              
              <div className="text-sm text-zinc-400 mb-4">
                📱 <span className="text-zinc-200">{order.customerPhone}</span> • {new Date(order.createdAt).toLocaleTimeString()}
              </div>

              <div className="space-y-1">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex text-sm text-zinc-300">
                    <span className="w-8 font-medium text-emerald-500">{item.quantity}x</span>
                    <span>{item.name || 'Unknown Item'}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col md:items-end w-full md:w-auto gap-4">
              <div className="text-2xl font-bold text-white">${order.totalAmount.toFixed(2)}</div>
              
              <div className="flex gap-2">
                {order.status === 'PENDING' && (
                  <>
                    <button onClick={() => updateStatus(order._id, 'PREPARING')} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Accept & Prepare</button>
                    <button onClick={() => updateStatus(order._id, 'CANCELLED')} className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-lg text-sm font-medium transition-colors">Reject</button>
                  </>
                )}
                {order.status === 'PREPARING' && (
                  <button onClick={() => updateStatus(order._id, 'READY')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Mark Ready</button>
                )}
                {order.status === 'READY' && (
                  <button onClick={() => updateStatus(order._id, 'DELIVERED')} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">Complete Delivery</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
