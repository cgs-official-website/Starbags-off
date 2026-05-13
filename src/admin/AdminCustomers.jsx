import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where, doc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubUsers();
      unsubOrders();
    };
  }, []);

  const getCustomerStats = (userId) => {
    const userOrders = orders.filter((o) => o.userId === userId);
    const spent = userOrders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0);
    return { orderCount: userOrders.length, spent };
  };

  const toggleRole = async (customer) => {
    const newRole = customer.role === "admin" ? "customer" : "admin";
    try {
      await updateDoc(doc(db, "users", customer.id), { role: newRole });
      setCustomers(customers.map((c) => c.id === customer.id ? { ...c, role: newRole } : c));
      toast.success(`Role changed to ${newRole}`);
    } catch (e) {
      toast.error("Failed to update role");
    }
  };

  const filtered = customers.filter((c) =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: customers.filter((c) => c.role !== "admin").length,
    admins: customers.filter((c) => c.role === "admin").length,
    avgSpent: orders.filter(o => o.status !== "cancelled").length 
      ? (orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0) / orders.filter(o => o.status !== "cancelled").length) 
      : 0
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Customer Dossier</h2>
          <p className="text-sm text-gray-500 font-medium">Manage user accounts and engagement</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: "Active Clients", value: stats.total, icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857", color: "bg-primary-50 text-primary-600" },
          { label: "Staff Admins", value: stats.admins, icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04", color: "bg-amber-50 text-amber-600" },
          { label: "Avg. Ticket Value", value: `₹${stats.avgSpent.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2", color: "bg-emerald-50 text-emerald-600" },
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
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-primary-50/50 border border-primary-100 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
             </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left bg-primary-50/50">
                <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Identity</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Engagement</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Investment</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Security Role</th>
                <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-50/50">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center animate-pulse text-gray-400 font-bold uppercase tracking-widest text-xs">Accessing Data Clusters...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-400 font-bold italic">No records found</td></tr>
              ) : filtered.map((customer) => {
                const { orderCount, spent } = getCustomerStats(customer.id);
                return (
                  <tr key={customer.id} className="hover:bg-primary-50/30 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white text-sm font-black shadow-lavender shrink-0">
                          {customer.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900">{customer.name || "Anonymous"}</p>
                          <p className="text-[10px] text-gray-400 font-bold lowercase tracking-tight">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-black text-gray-800 tracking-tight">{orderCount} Orders</p>
                      <p className="text-[10px] text-primary-500 font-bold uppercase tracking-widest mt-1">
                        {customer.createdAt ? `Joined ${new Date(customer.createdAt).toLocaleDateString()}` : 'Legacy User'}
                      </p>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-gray-900">₹{spent.toLocaleString("en-IN")}</td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${customer.role === "admin" ? "bg-primary-600 text-white border-primary-600 shadow-lavender" : "bg-gray-100 text-gray-400 border-gray-200"}`}>
                        {customer.role || "customer"}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                       <button
                        onClick={() => toggleRole(customer)}
                        className="text-[10px] font-black uppercase tracking-widest text-primary-600 hover:text-primary-700 bg-primary-50 px-4 py-2 rounded-xl border border-primary-100 hover:shadow-sm transition-all"
                      >
                        {customer.role === "admin" ? "Revoke Access" : "Grant Access"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
