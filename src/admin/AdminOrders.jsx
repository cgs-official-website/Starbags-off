import React, { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const STATUS_COLORS = {
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  processing: "bg-sky-100 text-sky-700 border-sky-200",
  shipped: "bg-primary-100 text-primary-700 border-primary-200",
  delivered: "bg-emerald-100 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "orders"));
    const data = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate());
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status, updatedAt: Timestamp.now() });
      setOrders(orders.map((o) => o.id === orderId ? { ...o, status } : o));
      if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status });
      toast.success(`Order marked as ${status}`);
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const filtered = orders.filter((o) => {
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    const matchSearch = !search || 
      o.id.includes(search) || 
      o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      o.userEmail?.toLowerCase().includes(search.toLowerCase()) || 
      o.userName?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = {
    total: orders.length,
    revenue: orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0),
    active: orders.filter((o) => ["pending", "processing", "shipped"].includes(o.status)).length,
  };

  return (
    <div className="flex gap-8 animate-fade-in">
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-8">
           <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Order Registry</h2>
            <p className="text-sm text-gray-500 font-medium">Manage and track customer shipments</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Total Volume", value: stats.total, icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", color: "bg-primary-50 text-primary-600" },
            { label: "Active Pipeline", value: stats.active, icon: "M13 10V3L4 14h7v7l9-11h-7z", color: "bg-amber-50 text-amber-600" },
            { label: "Gross Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z", color: "bg-emerald-50 text-emerald-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white p-6 rounded-[2rem] border border-primary-50 shadow-premium group hover:-translate-y-1 transition-all">
              <div className={`w-12 h-12 ${s.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.icon} /></svg>
              </div>
              <p className="text-2xl font-black text-gray-900">{s.value}</p>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] border border-primary-50 shadow-premium overflow-hidden">
          <div className="p-6 border-b border-primary-50 flex flex-wrap gap-4 items-center justify-between">
             <div className="relative group flex-1 max-w-md">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-primary-50/50 border border-primary-100 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
             </div>
             <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-white border border-primary-100 rounded-2xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
              >
                <option value="all">All Channels</option>
                {STATUSES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
              </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left bg-primary-50/50">
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Order Reference</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Customer Details</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Investment</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Status</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-50/50">
                {filtered.map((order) => (
                  <tr key={order.id} onClick={() => setSelectedOrder(order)} className={`hover:bg-primary-50/30 cursor-pointer transition-colors ${selectedOrder?.id === order.id ? 'bg-primary-50/50' : ''}`}>
                    <td className="px-8 py-5">
                      <p className="text-xs font-black text-primary-600 tracking-widest uppercase">{order.orderNumber || `#${order.id.slice(-8).toUpperCase()}`}</p>
                      <p className="text-[10px] text-gray-400 font-bold mt-1">{order.createdAt?.toDate()?.toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-black text-gray-900">{order.userName || 'Guest'}</p>
                      <p className="text-[10px] text-gray-400 font-bold lowercase tracking-tight">{order.userEmail}</p>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-gray-900">₹{order.total?.toLocaleString("en-IN")}</td>
                    <td className="px-6 py-5 text-center">
                       <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                       <button className="text-primary-600 font-black text-[10px] uppercase tracking-widest hover:underline">View File</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Side Panel Detail */}
      {selectedOrder && (
        <div className="w-96 shrink-0 space-y-6 animate-slide-left">
           <div className="bg-white rounded-[2.5rem] border border-primary-50 shadow-premium p-8 sticky top-8">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-lg font-black text-gray-900 tracking-tight">Order Dossier</h3>
                 <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition-all">✕</button>
              </div>

              <div className="space-y-8">
                 <div className="p-4 bg-primary-50/50 rounded-2xl border border-primary-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Lifecycle Status</p>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                      className="w-full bg-white border border-primary-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-700 shadow-sm"
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                    </select>
                 </div>

                 <div className="space-y-4">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Shipment Artifacts</p>
                    <div className="space-y-3">
                       {selectedOrder.items?.map((item, i) => (
                         <div key={i} className="flex items-center gap-4 group">
                            <div className="w-12 h-12 bg-primary-50 rounded-xl overflow-hidden shadow-sm p-0.5">
                               <img src={item.imageUrl} className="w-full h-full object-cover rounded-lg" />
                            </div>
                            <div className="flex-1">
                               <p className="text-xs font-black text-gray-900 line-clamp-1">{item.name}</p>
                               <p className="text-[9px] text-primary-500 font-black uppercase tracking-tight">Qty: {item.quantity} × ₹{item.price?.toLocaleString("en-IN")}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="pt-6 border-t border-primary-50 space-y-3">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-400"><span>Investment Total</span><span className="text-gray-900">₹{selectedOrder.total?.toLocaleString("en-IN")}</span></div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-400"><span>Taxation (GST)</span><span className="text-gray-900">₹{selectedOrder.tax?.toLocaleString("en-IN")}</span></div>
                    {selectedOrder.discount > 0 && <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-emerald-500"><span>Loyalty Rebate</span><span>-₹{selectedOrder.discount?.toLocaleString("en-IN")}</span></div>}
                 </div>

                 <div className="pt-6 border-t border-primary-50">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Logistics Data</p>
                    <p className="text-xs font-bold text-gray-700 leading-relaxed bg-primary-50/30 p-4 rounded-2xl border border-primary-50">
                       {selectedOrder.shippingAddress?.firstName} {selectedOrder.shippingAddress?.lastName}<br />
                       {selectedOrder.shippingAddress?.address}<br />
                       {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zip}<br />
                       <span className="text-[10px] font-black text-primary-600 tracking-widest mt-2 block">{selectedOrder.shippingAddress?.phone}</span>
                    </p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
