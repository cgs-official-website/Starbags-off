import React, { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleUpdateStock = async (productId) => {
    const val = parseInt(editStock);
    if (isNaN(val) || val < 0) return toast.error("Enter a valid stock number");
    try {
      await updateDoc(doc(db, "products", productId), { stock: val });
      setProducts(products.map((p) => p.id === productId ? { ...p, stock: val } : p));
      setEditingId(null);
      toast.success("Stock updated!");
    } catch (e) {
      toast.error("Failed to update stock");
    }
  };

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "all" ? true :
      filterStatus === "out" ? p.stock === 0 :
      filterStatus === "low" ? p.stock > 0 && p.stock <= 10 :
      p.stock > 10;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: products.length,
    outOfStock: products.filter((p) => p.stock === 0).length,
    lowStock: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
    totalValue: products.reduce((s, p) => s + (p.price * p.stock), 0),
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return "bg-red-100 text-red-700";
    if (stock <= 5) return "bg-red-50 text-red-600";
    if (stock <= 10) return "bg-orange-100 text-orange-700";
    return "bg-green-100 text-green-700";
  };

  const getStockLabel = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 5) return "Critical";
    if (stock <= 10) return "Low Stock";
    return "In Stock";
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Inventory Management</h2>
        <p className="text-sm text-gray-500">Monitor and update product stock levels</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Products", value: stats.total, color: "text-gray-900", bg: "bg-gray-50" },
          { label: "Out of Stock", value: stats.outOfStock, color: "text-red-600", bg: "bg-red-50" },
          { label: "Low Stock", value: stats.lowStock, color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Inventory Value", value: `$${stats.totalValue.toFixed(0)}`, color: "text-green-700", bg: "bg-green-50" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-gray-100`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
          />
        </div>
        <div className="flex rounded-xl border border-gray-200 overflow-hidden text-sm">
          {[["all","All"],["in","In Stock"],["low","Low Stock"],["out","Out of Stock"]].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterStatus(val)}
              className={`px-3 py-2 transition-colors ${filterStatus === val ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse"></div>)}</div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-5 py-3">Product</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-right px-4 py-3">Price</th>
                  <th className="text-center px-4 py-3">Stock Level</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-center px-4 py-3">Value</th>
                  <th className="text-center px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400">No products match your filter</td></tr>
                ) : filtered.map((p) => (
                  <tr key={p.id} className={`hover:bg-gray-50 ${p.stock === 0 ? "bg-red-50/30" : p.stock <= 5 ? "bg-orange-50/20" : ""}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                          )}
                        </div>
                        <p className="font-medium text-gray-800 truncate max-w-[180px]">{p.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">{p.category}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-700">${p.price?.toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      {editingId === p.id ? (
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={editStock}
                            onChange={(e) => setEditStock(e.target.value)}
                            className="w-20 border border-indigo-300 rounded-lg px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            autoFocus
                            onKeyDown={(e) => e.key === "Enter" && handleUpdateStock(p.id)}
                          />
                          <button onClick={() => handleUpdateStock(p.id)} className="text-green-600 hover:text-green-700">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          </button>
                          <button onClick={() => setEditingId(null)} className="text-red-500 hover:text-red-600">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-24 bg-gray-100 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all ${p.stock === 0 ? "bg-red-500" : p.stock <= 5 ? "bg-orange-500" : p.stock <= 20 ? "bg-yellow-400" : "bg-green-500"}`}
                              style={{ width: `${Math.min(100, (p.stock / 100) * 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-gray-800 w-8 text-right">{p.stock}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStockBadge(p.stock)}`}>
                        {getStockLabel(p.stock)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-600 font-medium">
                      ${(p.price * p.stock).toFixed(0)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {editingId !== p.id && (
                        <button
                          onClick={() => { setEditingId(p.id); setEditStock(String(p.stock)); }}
                          className="text-indigo-600 hover:text-indigo-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 border border-indigo-100 transition-colors"
                        >
                          Update Stock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
