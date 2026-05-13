// OrderConfirmationPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

export function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getDoc(doc(db, "orders", id)).then((snap) => {
      if (snap.exists()) setOrder({ id: snap.id, ...snap.data() });
    });
  }, [id]);

  return (
    <div className="min-h-[70vh] bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Order Confirmed!</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-4">Thank you for your purchase.</p>
      <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 mb-6 text-left border border-gray-100 dark:border-gray-800">
        <p className="text-sm text-gray-500">Order ID</p>
        <p className="font-mono font-semibold text-gray-800 dark:text-gray-200">{id}</p>
        {order && (
          <>
            <p className="text-sm text-gray-500 mt-3">Total Paid</p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">₹{order.total?.toLocaleString("en-IN")}</p>
            <p className="text-sm text-gray-500 mt-3">Status</p>
            <span className="bg-yellow-100 text-yellow-700 text-xs font-medium px-2 py-1 rounded-full">{order.status}</span>
          </>
        )}
      </div>
      <div className="flex gap-4 justify-center">
        <Link to="/orders" className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors">View Orders</Link>
        <Link to="/shop" className="border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors">Continue Shopping</Link>
      </div>
    </div>
    </div>
  );
}

// OrdersPage.jsx

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;
    getDocs(query(collection(db, "orders"), where("userId", "==", currentUser.uid))).then((snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a,b) => (b.createdAt?.toDate() || 0) - (a.createdAt?.toDate() || 0)));
      setLoading(false);
    });
  }, [currentUser]);

  const STATUS_CONFIG = { 
    pending: { color: "bg-amber-50 text-amber-700 border-amber-100", step: 1, label: "Awaiting Confirmation" }, 
    processing: { color: "bg-blue-50 text-blue-700 border-blue-100", step: 2, label: "In Production" }, 
    shipped: { color: "bg-indigo-50 text-indigo-700 border-indigo-100", step: 3, label: "Dispatched" }, 
    delivered: { color: "bg-emerald-50 text-emerald-700 border-emerald-100", step: 4, label: "Delivered to Vault" }, 
    cancelled: { color: "bg-rose-50 text-rose-700 border-rose-100", step: 0, label: "Voided" } 
  };

  if (!currentUser) return (
    <div className="min-h-[60vh] flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center space-y-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Login Required</h1>
        <Link to="/login" className="btn-primary inline-block px-12 py-4 rounded-2xl">Sign In to View Orders</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-24 transition-colors duration-500">
      {/* HEADER SECTION */}
      <div className="bg-gray-950 pt-32 pb-48 px-4 relative overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter mb-4 text-center md:text-left">Order History</h1>
          <p className="text-gray-400 font-bold text-lg text-center md:text-left">Tracking your collection of handcrafted excellence.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-24 relative z-20">
        {loading ? (
          <div className="grid grid-cols-1 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 bg-white rounded-[3rem] animate-pulse shadow-premium border border-gray-100"></div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-[3rem] p-16 md:p-24 shadow-premium border border-gray-100 dark:border-gray-800 text-center space-y-8 transition-colors duration-500">
            <div className="w-32 h-32 bg-gray-50 dark:bg-gray-800 rounded-[2.5rem] flex items-center justify-center mx-auto">
              <svg className="w-16 h-16 text-gray-200 dark:text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Your Vault is Empty</h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto font-medium">You haven't acquired any Starbags artisan pieces yet. Start your collection today.</p>
            </div>
            <Link to="/shop" className="btn-primary inline-block px-16 py-5 rounded-[2rem]">Explore the Collection</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12">
            {orders.map((order) => (
              <div key={order.id} className="bg-white dark:bg-gray-900 rounded-[3.5rem] shadow-premium border border-gray-100 dark:border-gray-800 overflow-hidden group hover:shadow-2xl transition-all duration-700">
                <div className="p-8 md:p-12">
                   {/* ORDER HEADER */}
                   <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-12">
                    <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Artisan Transaction ID</p>
                      <p className="font-mono text-lg font-black text-gray-900 dark:text-white tracking-tight">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-sm font-bold text-gray-400">{order.createdAt?.toDate()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    
                    <div className="flex flex-col md:items-end gap-3">
                      <span className={`text-[10px] font-black px-6 py-2 rounded-full uppercase tracking-widest border ${STATUS_CONFIG[order.status]?.color || "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700"}`}>
                        {STATUS_CONFIG[order.status]?.label || order.status}
                      </span>
                      <p className="text-3xl font-black text-gray-950 dark:text-white tracking-tighter mt-1">₹{order.total?.toLocaleString("en-IN")}</p>
                    </div>
                  </div>

                  {/* PROGRESS TIMELINE */}
                  <div className="mb-12 relative">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 dark:bg-gray-800 -translate-y-1/2 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary-600 transition-all duration-1000 ease-out" 
                        style={{ width: `${(STATUS_CONFIG[order.status]?.step / 4) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between relative z-10">
                      {[1, 2, 3, 4].map((step) => (
                        <div 
                          key={step} 
                          className={`w-10 h-10 rounded-xl flex items-center justify-center border-4 border-white dark:border-gray-900 transition-all duration-500 shadow-lg ${STATUS_CONFIG[order.status]?.step >= step ? "bg-primary-600 text-white scale-110" : "bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-600"}`}
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {step === 1 && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />}
                            {step === 2 && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />}
                            {step === 3 && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />}
                            {step === 4 && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />}
                          </svg>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ITEM GRID */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-6 pt-12 border-t border-gray-100 dark:border-gray-800">
                    {order.items?.map((item, i) => (
                      <div key={i} className="group/item relative">
                        <div className="aspect-square rounded-[2rem] bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm group-hover/item:shadow-xl transition-all duration-500">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-700" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-200">
                               <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                          )}
                        </div>
                        <div className="absolute -top-2 -right-2 bg-gray-950 dark:bg-primary-600 text-white w-8 h-8 rounded-full text-[10px] font-black flex items-center justify-center shadow-lg border-2 border-white dark:border-gray-900">
                          x{item.quantity}
                        </div>
                        <p className="mt-3 text-[10px] font-black text-gray-400 uppercase tracking-widest line-clamp-1">{item.name}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ORDER FOOTER / ACTIONS */}
                <div className="bg-gray-50/50 dark:bg-gray-950/20 p-8 flex flex-col md:flex-row gap-6 items-center justify-between border-t border-gray-100 dark:border-gray-800">
                  <p className="text-xs font-bold text-gray-500 italic">"Thank you for supporting artisan craftsmanship."</p>
                  <div className="flex gap-4 w-full md:w-auto">
                    <Link to={`/contact`} className="flex-1 md:flex-none text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white font-black uppercase tracking-widest text-[9px] px-10 py-5 rounded-[1.5rem] hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm">
                      Support
                    </Link>
                    <button className="flex-1 md:flex-none bg-gray-950 text-white font-black uppercase tracking-widest text-[9px] px-10 py-5 rounded-[1.5rem] hover:bg-primary-600 transition-all shadow-xl active:scale-95">
                      Re-Order Items
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// WishlistPage.jsx

export function WishlistPage() {
  const { wishlist, toggle } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Wishlist ({wishlist.length})</h1>
        {wishlist.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
            <div className="text-5xl mb-4">💝</div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Your wishlist is empty</p>
            <Link to="/shop" className="text-primary-600 font-black uppercase tracking-widest text-[10px] mt-4 block">Browse products</Link>
          </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {wishlist.map((p) => (
            <div key={p.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500">
              <Link to={`/product/${p.id}`} className="block aspect-square bg-gray-50 dark:bg-gray-800 overflow-hidden">
                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform" /> : <div className="w-full h-full flex items-center justify-center text-gray-200"><svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>}
              </Link>
              <div className="p-3">
                <Link to={`/product/${p.id}`} className="text-sm font-semibold text-gray-800 dark:text-gray-200 hover:text-primary-600 line-clamp-2 mb-2 block">{p.name}</Link>
                <p className="font-bold text-gray-900 dark:text-white mb-3">₹{p.price?.toLocaleString("en-IN")}</p>
                <div className="flex gap-2">
                  <button onClick={() => { addToCart(p); toast.success("Added to cart!"); }} className="flex-1 bg-indigo-600 text-white text-xs font-medium py-2 rounded-lg hover:bg-indigo-700 transition-colors">Add to Cart</button>
                  <button onClick={() => toggle(p)} className="p-2 border border-gray-200 rounded-lg text-pink-500 hover:bg-pink-50">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}
