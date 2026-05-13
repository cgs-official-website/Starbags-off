import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { doc, updateDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebase";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

export default function ProfilePage() {
  const { currentUser } = useAuth();
  const [name, setName] = useState(currentUser?.displayName || "");
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ orders: 0, wishlist: 0 });

  useEffect(() => {
    if (!currentUser) return;
    const fetchStats = async () => {
      try {
        const orderSnap = await getDocs(query(collection(db, "orders"), where("userId", "==", currentUser.uid)));
        const wishlistSnap = await getDocs(collection(db, "users", currentUser.uid, "wishlist"));
        setStats({ 
          orders: orderSnap.size, 
          wishlist: wishlistSnap.size 
        });
      } catch (e) {
        console.error(e);
      }
    };
    fetchStats();
  }, [currentUser]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, { displayName: name });
      await updateDoc(doc(db, "users", currentUser.uid), { name });
      toast.success("Profile updated successfully!");
    } catch (e) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) return toast.error("Passwords don't match");
    if (newPwd.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPwd);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPwd);
      setCurrentPwd(""); setNewPwd(""); setConfirmPwd("");
      toast.success("Password secured successfully!");
    } catch (e) {
      toast.error("Incorrect current password");
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center space-y-6">
        <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto">
          <svg className="w-12 h-12 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Access Restricted</h1>
        <p className="text-gray-500 max-w-xs mx-auto">Please sign in to your artisan vault to view your profile and orders.</p>
        <Link to="/login" className="btn-primary inline-block px-12 py-4 rounded-2xl">Sign In</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-24 transition-colors duration-500">
      {/* 1. CINEMATIC HEADER */}
      <div className="bg-gray-950 pt-32 pb-48 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.3),transparent_50%)]"></div>
        </div>
        
        <div className="max-w-6xl mx-auto relative z-10 text-center md:text-left flex flex-col md:flex-row items-center gap-10">
          <div className="relative group">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-[2.5rem] md:rounded-[4rem] flex items-center justify-center text-white text-5xl md:text-7xl font-black shadow-2xl group-hover:scale-105 transition-transform duration-700 ring-8 ring-white/10">
              {currentUser.displayName?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="absolute -bottom-2 -right-2 bg-emerald-500 w-8 h-8 md:w-12 md:h-12 rounded-full border-4 border-gray-950 flex items-center justify-center text-white">
              <svg className="w-4 h-4 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter">{currentUser.displayName || "Artisan Member"}</h1>
              <span className="bg-primary-500/20 text-primary-400 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-primary-500/30">Official Member</span>
            </div>
            <p className="text-gray-400 font-bold text-lg">{currentUser.email}</p>
            <div className="flex items-center justify-center md:justify-start gap-8 pt-4">
              <div className="text-center md:text-left">
                <p className="text-2xl font-black text-white leading-none">{stats.orders}</p>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">Orders Placed</p>
              </div>
              <div className="w-px h-8 bg-gray-800"></div>
              <div className="text-center md:text-left">
                <p className="text-2xl font-black text-white leading-none">{stats.wishlist}</p>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">Vault Items</p>
              </div>
              <div className="w-px h-8 bg-gray-800"></div>
              <div className="text-center md:text-left">
                <p className="text-2xl font-black text-white leading-none">{new Date(currentUser.metadata?.creationTime).getFullYear()}</p>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">Joined Vault</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. BENTO CONTENT */}
      <div className="max-w-6xl mx-auto px-4 -mt-24 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          
          {/* Quick Actions / Personal Info */}
          <div className="lg:col-span-2 space-y-12">
            <section className="bg-white dark:bg-gray-900 rounded-[3rem] p-10 md:p-16 shadow-premium border border-gray-100 dark:border-gray-800 transition-colors duration-500">
               <div className="flex items-center gap-6 mb-12">
                  <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600">
                     <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Personal Details</h2>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Manage your artisan identity</p>
                  </div>
               </div>

               <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-[2rem] px-8 py-5 font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all shadow-inner"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Email Address</label>
                    <input
                      type="email"
                      value={currentUser.email}
                      disabled
                      className="w-full bg-gray-100 dark:bg-gray-800/50 border-none rounded-[2rem] px-8 py-5 font-bold text-gray-400 cursor-not-allowed shadow-inner"
                    />
                  </div>
                  <div className="md:col-span-2 pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full md:w-fit bg-gray-950 text-white font-black uppercase tracking-[0.2em] text-[10px] px-16 py-6 rounded-[2rem] hover:bg-primary-600 transition-all shadow-xl disabled:opacity-50 active:scale-95"
                    >
                      {loading ? "Updating..." : "Update Identity"}
                    </button>
                  </div>
               </form>
            </section>

            <section className="bg-white rounded-[3rem] p-10 md:p-16 shadow-premium border border-gray-100">
               <div className="flex items-center gap-6 mb-12">
                  <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600">
                     <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Security Vault</h2>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Rotate your access credentials</p>
                  </div>
               </div>

               <form onSubmit={handleChangePassword} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Current Password</label>
                      <input
                        type="password"
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-[2rem] px-8 py-5 font-bold text-gray-900 focus:ring-2 focus:ring-rose-500 transition-all shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">New Password</label>
                      <input
                        type="password"
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-[2rem] px-8 py-5 font-bold text-gray-900 focus:ring-2 focus:ring-rose-500 transition-all shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-[2rem] px-8 py-5 font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 transition-all shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full md:w-fit bg-rose-600 text-white font-black uppercase tracking-[0.2em] text-[10px] px-16 py-6 rounded-[2rem] hover:bg-rose-700 transition-all shadow-xl disabled:opacity-50 active:scale-95"
                    >
                      {loading ? "Securing..." : "Rotate Vault Key"}
                    </button>
                  </div>
               </form>
            </section>
          </div>

          {/* Sidebar / Stats */}
          <div className="space-y-8">
            <div className="bg-primary-600 rounded-[3rem] p-12 text-white shadow-lavender overflow-hidden relative group">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
              <h3 className="text-lg font-black uppercase tracking-widest mb-8 opacity-80">Vault Status</h3>
              <div className="space-y-8 relative z-10">
                <Link to="/orders" className="flex items-center justify-between group/item">
                  <div>
                    <p className="text-3xl font-black">{stats.orders}</p>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Orders Recorded</p>
                  </div>
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover/item:translate-x-2 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </Link>
                <div className="h-px bg-white/10"></div>
                <Link to="/wishlist" className="flex items-center justify-between group/item">
                  <div>
                    <p className="text-3xl font-black">{stats.wishlist}</p>
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Items in Vault</p>
                  </div>
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center group-hover/item:translate-x-2 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-premium">
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-8">Artisan Support</h3>
              <p className="text-gray-500 font-bold text-xs leading-relaxed mb-8">Need assistance with your artisan goods? Our craftsmen are standing by.</p>
              <Link to="/contact" className="block text-center bg-gray-50 text-gray-900 font-black uppercase tracking-widest text-[9px] py-5 rounded-[2rem] border border-gray-100 hover:bg-gray-100 transition-all">
                Contact the Studio
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
