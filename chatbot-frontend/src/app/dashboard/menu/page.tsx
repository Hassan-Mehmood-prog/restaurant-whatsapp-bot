"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";

export default function MenuPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', category: '' });

  const loadMenu = async () => {
    try {
      const data = await fetchAPI("/menu");
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure?")) {
      await fetchAPI(`/menu/${id}`, { method: 'DELETE' });
      loadMenu();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchAPI("/menu", {
      method: "POST",
      body: JSON.stringify({
        ...formData,
        price: parseFloat(formData.price)
      })
    });
    setIsModalOpen(false);
    setFormData({ name: '', description: '', price: '', category: '' });
    loadMenu();
  };

  if (loading) return <div className="text-zinc-400 animate-pulse">Loading menu...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-zinc-900 p-6 rounded-xl border border-zinc-800">
        <div>
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-400">Menu Catalog</h2>
          <p className="text-zinc-500 mt-1">Manage what your customers see on WhatsApp</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-lg active:scale-95 transition-all shadow-lg flex items-center space-x-2 font-medium"
        >
          <span>➕ Add New Item</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900 rounded-xl border border-zinc-800 border-dashed">
          <p className="text-zinc-500 mb-4">You have no menu items cataloged yet.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-green-500 hover:text-green-400 font-medium underline underline-offset-4"
          >
            Add your first item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item._id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl hover:border-zinc-700 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-green-500 bg-green-500/10 px-3 py-1 rounded-full">
                  {item.category}
                </span>
                <span className="text-xl font-bold text-emerald-400">${item.price}</span>
              </div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-white transition-colors text-zinc-200">{item.name}</h3>
              <p className="text-zinc-400 text-sm mb-6 line-clamp-2">{item.description}</p>
              
              <div className="flex justify-end border-t border-zinc-800 pt-4">
                <button 
                  onClick={() => handleDelete(item._id)}
                  className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
                >
                  Delete Item
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl w-full max-w-md shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold mb-6 text-white">New Menu Item</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Item Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="e.g. Classic Cheeseburger" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Price ($)</label>
                  <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="0.00" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Category</label>
                  <input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-green-500" placeholder="e.g. Mains" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Description</label>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none" placeholder="A juicy beef patty with..." />
              </div>
              
              <div className="flex justify-end space-x-3 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-zinc-400 hover:text-white font-medium transition-colors">Cancel</button>
                <button type="submit" className="bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-lg active:scale-95 transition-all shadow-lg font-medium">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
