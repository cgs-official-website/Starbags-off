import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { collection, getDocs, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { path: "/admin", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { path: "/admin/products", label: "Products", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
  { path: "/admin/inventory", label: "Inventory", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
  { path: "/admin/orders", label: "Orders", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" },
  { path: "/admin/banners", label: "Offers & Banners", icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" },
  { path: "/admin/coupons", label: "Coupons", icon: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" },
  { path: "/admin/customers", label: "Customers", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
];

export function AdminLayout() {
  const { currentUser, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!currentUser || userRole !== "admin") navigate("/login");
  }, [currentUser, userRole]);

  return (
    <div className="flex h-screen bg-primary-50/30">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 fixed lg:relative z-50 h-full w-72 bg-gray-900 text-white flex flex-col transition-transform duration-300 shadow-2xl`}>
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lavender rotate-3">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </div>
            <div>
              <p className="text-xl font-black tracking-tight text-white">Star<span className="text-primary-400">bags</span></p>
              <p className="text-[10px] uppercase tracking-widest text-primary-400 font-bold opacity-80">Premium Admin</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${
                location.pathname === item.path 
                  ? "bg-primary-600 text-white shadow-lavender scale-[1.02]" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} /></svg>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-sm font-black ring-4 ring-white/5 shadow-inner">
              {currentUser?.displayName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{currentUser?.displayName}</p>
              <p className="text-[10px] text-gray-500 truncate font-medium">{currentUser?.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/" className="flex-1 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-white py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all">Store</Link>
            <button onClick={logout} className="flex-1 text-center text-[10px] font-bold uppercase tracking-wider text-red-400 hover:text-red-300 py-2.5 rounded-xl border border-red-500/20 hover:bg-red-500/10 transition-all">Logout</button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white/70 backdrop-blur-md border-b border-primary-50 px-8 py-5 flex items-center justify-between sticky top-0 z-40">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-500 hover:bg-primary-50 rounded-xl transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="flex flex-col">
            <h1 className="font-black text-gray-900 text-2xl tracking-tight leading-none">
              {NAV_ITEMS.find(n => n.path === location.pathname)?.label || "Admin"}
            </h1>
            <p className="text-xs text-gray-400 font-medium mt-1">Management Overview</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <p className="text-xs font-bold text-gray-900">{new Date().toLocaleDateString("en-US", { weekday: "long" })}</p>
              <p className="text-[10px] text-primary-500 font-bold">{new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
            </div>
            <div className="w-px h-8 bg-primary-100 mx-2 hidden sm:block"></div>
            <button className="p-2.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-white to-primary-50/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState({ revenue: 0, orders: 0, products: 0, customers: 0 });
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, "orders"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(data);
      setRecentOrders(data.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 5));
      setStats(prev => ({
        ...prev,
        revenue: data.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0),
        orders: data.length
      }));
    });

    const unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setProducts(data);
      const active = data.filter(p => p.active);
      setStats(prev => ({ ...prev, products: active.length }));
      setLowStock(active.filter(p => p.stock <= 5).slice(0, 5));
      setLoading(false);
    });

    const unsubUsers = onSnapshot(query(collection(db, "users"), where("role", "==", "customer")), (snap) => {
      setStats(prev => ({ ...prev, customers: snap.size }));
    });

    return () => {
      unsubOrders();
      unsubProducts();
      unsubUsers();
    };
  }, []);

  // Analytics Helpers
  const getMonthlyRevenue = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = date.toLocaleDateString("en-US", { month: "short" });
      const revenue = orders
        .filter((o) => o.status !== "cancelled" && o.createdAt?.toDate()?.toISOString()?.startsWith(key))
        .reduce((s, o) => s + (o.total || 0), 0);
      months.push({ label, revenue });
    }
    return months;
  };

  const categoryRevenue = () => {
    const cats = {};
    orders.filter((o) => o.status !== "cancelled").forEach((o) => {
      o.items?.forEach((item) => {
        const cat = item.category || "Other";
        cats[cat] = (cats[cat] || 0) + (item.price * item.quantity);
      });
    });
    return Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 5);
  };

  const statusCounts = () => {
    const counts = {};
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return counts;
  };

  const monthly = getMonthlyRevenue();
  const topCats = categoryRevenue();
  const statuses = statusCounts();
  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const STATUS_COLORS_HEX = { pending: "#f59e0b", processing: "#0ea5e9", shipped: "#8b5cf6", delivered: "#10b981", cancelled: "#f43f5e" };
  const STATUS_COLORS = { pending: "bg-amber-100 text-amber-700", processing: "bg-blue-100 text-blue-700", shipped: "bg-primary-100 text-primary-700", delivered: "bg-emerald-100 text-emerald-700", cancelled: "bg-rose-100 text-rose-700" };

  const STAT_CARDS = [
    { label: "Net Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z", color: "bg-emerald-50 text-emerald-600 shadow-emerald-100" },
    { label: "Order Volume", value: stats.orders, icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", color: "bg-blue-50 text-blue-600 shadow-blue-100" },
    { label: "Live Catalog", value: stats.products, icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4", color: "bg-primary-50 text-primary-600 shadow-lavender" },
    { label: "Active Clients", value: stats.customers, icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z", color: "bg-rose-50 text-rose-600 shadow-rose-100" },
  ];

  if (loading) return <div className="p-8 text-center animate-pulse font-black text-primary-400">SYNCING BUSINESS DATA...</div>;

  return (
    <div className="space-y-12 animate-fade-in">
      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {STAT_CARDS.map((s) => (
          <div key={s.label} className="bg-white rounded-[2.5rem] border border-primary-50 p-7 shadow-premium hover:scale-[1.02] transition-all duration-300 group">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${s.color} group-hover:rotate-12 transition-transform`}>
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.icon} /></svg>
            </div>
            <p className="text-3xl font-black text-gray-900 tracking-tight">{s.value}</p>
            <p className="text-[10px] font-black text-gray-400 mt-2 uppercase tracking-[0.2em]">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Projection Chart */}
        <div className="lg:col-span-2 card-premium p-10">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-10">Revenue Projection</h3>
          <div className="flex items-end gap-6 h-64 px-4">
            {monthly.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-4 group">
                <div className="text-[10px] font-black text-primary-500 opacity-0 group-hover:opacity-100 transition-opacity">₹{(m.revenue/1000).toFixed(1)}k</div>
                <div className="w-full bg-primary-50 rounded-t-[2rem] relative overflow-hidden h-48">
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-primary-600 rounded-t-[2rem] transition-all duration-1000 shadow-lavender"
                    style={{ height: `${(m.revenue / maxRevenue) * 100}%`, minHeight: m.revenue > 0 ? "12px" : "0" }}
                  />
                </div>
                <div className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Distribution */}
        <div className="card-premium p-10">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-10">Status Pipeline</h3>
          <div className="space-y-8">
            {Object.entries(statuses).map(([status, count]) => {
              const pct = Math.round((count / orders.length) * 100);
              return (
                <div key={status} className="group">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full" style={{ background: STATUS_COLORS_HEX[status] || "#9ca3af" }}></span>
                      <span className="text-[11px] font-black uppercase tracking-widest text-gray-700">{status}</span>
                    </div>
                    <span className="text-[11px] font-black text-primary-600 bg-primary-50 px-2 py-0.5 rounded-lg">{pct}%</span>
                  </div>
                  <div className="bg-primary-50 rounded-full h-2.5 overflow-hidden border border-primary-50/50">
                    <div
                      className="h-full transition-all duration-1000"
                      style={{ width: `${pct}%`, background: STATUS_COLORS_HEX[status] || "#9ca3af" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Performance */}
        <div className="card-premium p-10">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-10">Category Performance</h3>
          <div className="space-y-7">
            {topCats.map(([cat, rev]) => (
              <div key={cat} className="flex items-center gap-5 group">
                <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-xl shadow-sm border border-primary-100 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  {cat === "Electronics" ? "💻" : cat === "Fashion" ? "👗" : cat === "Home" ? "🏠" : cat === "Sports" ? "⚽" : cat === "Books" ? "📚" : "🛍️"}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-3">
                    <span className="text-gray-900">{cat}</span>
                    <span className="text-primary-600 font-black">₹{rev.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="bg-primary-50 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary-600 h-full transition-all duration-1000"
                      style={{ width: `${(rev / topCats[0][1]) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock & Alerts */}
        <div className="card-premium p-10">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-10">Inventory Alerts</h3>
          <div className="space-y-5">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center gap-5 p-4 bg-primary-50/30 rounded-3xl border border-primary-50 hover:border-primary-200 transition-all">
                <div className="w-14 h-14 bg-white rounded-2xl overflow-hidden shadow-sm p-1 border border-primary-100">
                   {p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover rounded-xl" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-gray-900 truncate uppercase tracking-tight">{p.name}</p>
                  <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">{p.category}</p>
                </div>
                <span className={`px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${p.stock === 0 ? "bg-rose-500 text-white shadow-lavender" : "bg-amber-500 text-white shadow-amber-200"}`}>
                  {p.stock === 0 ? "Empty" : `${p.stock} Unit`}
                </span>
              </div>
            ))}
            {lowStock.length === 0 && (
              <div className="py-20 text-center">
                 <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-sm"><svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
                 <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Inventory Optimized</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card-premium p-10 overflow-hidden">
        <div className="flex items-center justify-between mb-10">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Recent Transactions</h3>
          <Link to="/admin/orders" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-600 hover:tracking-[0.3em] transition-all">Audit All Orders →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
             <thead className="bg-primary-50/50">
               <tr>
                 <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Order ID</th>
                 <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Customer</th>
                 <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
                 <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Investment</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-primary-50/50">
               {recentOrders.map(order => (
                 <tr key={order.id} className="hover:bg-primary-50/20 transition-colors group">
                    <td className="px-6 py-5 text-xs font-black text-primary-600 group-hover:translate-x-2 transition-transform">{order.orderNumber || `#${order.id.slice(0,8)}`}</td>
                    <td className="px-6 py-5">
                       <p className="text-sm font-black text-gray-900">{order.userName || 'Anonymous'}</p>
                       <p className="text-[10px] text-gray-400 font-bold lowercase tracking-tight">{order.userEmail}</p>
                    </td>
                    <td className="px-6 py-5">
                       <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}>{order.status}</span>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-gray-900">₹{order.total?.toLocaleString("en-IN")}</td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
