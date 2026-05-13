import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useTheme } from "../context/ThemeContext";
import logo from '../images/logo.png';

export default function Navbar() {
  const { currentUser, userRole, logout } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { darkMode, toggleDarkMode } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <>
      <nav className={`bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 sticky top-0 z-50 transition-all ${isScrolled ? "py-2" : "py-2"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-0 group shrink-0 mr-4">
              <img src={logo} alt="Starbags" className="h-14 md:h-20 w-12 md:w-16 object-contain object-left group-hover:scale-110 transition-all duration-700" />
              <span className="text-xl md:text-3xl font-black tracking-tighter text-gray-900 dark:text-white leading-none -ml-4 md:-ml-7">Star<span className="text-primary-600">bags</span></span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-10">
              {['Home', 'Shop', 'Bags', 'Wallets', 'Belts'].map((item) => (
                <Link 
                  key={item} 
                  to={item === 'Home' ? '/' : (item === 'Shop' ? '/shop' : `/shop?category=${item}`)} 
                  className="text-gray-500 dark:text-gray-400 hover:text-primary-600 text-xs font-black uppercase tracking-widest transition-all hover:scale-105"
                >
                  {item}
                </Link>
              ))}
            </div>

            {/* Right Icons */}
            <div className="flex items-center gap-2 md:gap-5">
              <button onClick={toggleDarkMode} className="p-2 text-gray-400 dark:text-gray-200 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-gray-800 rounded-2xl transition-all">
                {darkMode ? 
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1m-16 0h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg> :
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                }
              </button>

              <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-gray-400 dark:text-gray-200 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-gray-800 rounded-2xl transition-all">
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </button>

              <Link to="/wishlist" className="relative p-2 text-gray-400 dark:text-gray-200 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-gray-800 rounded-2xl transition-all">
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                {wishlist?.length > 0 && <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black ring-2 ring-white dark:ring-gray-900">{wishlist.length}</span>}
              </Link>

              <Link to="/cart" className="relative p-2 text-gray-400 dark:text-gray-200 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-gray-800 rounded-2xl transition-all">
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                {cart?.length > 0 && <span className="absolute top-1 right-1 bg-primary-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black ring-2 ring-white dark:ring-gray-900">{cart.length}</span>}
              </Link>

              {/* Desktop User Dropdown */}
              {currentUser ? (
                <div className="hidden lg:block relative group">
                  <button className="flex items-center gap-2 p-1.5 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-black text-[10px] tracking-widest px-4 py-2 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-all uppercase">
                    {currentUser.displayName?.split(' ')[0] || "Account"}
                  </button>
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-3xl shadow-2xl border border-primary-50 py-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 transform group-hover:translate-y-0 translate-y-4">
                    <div className="px-6 py-3 border-b border-primary-50 mb-3">
                      <p className="text-xs font-black text-gray-900 uppercase tracking-tighter">{currentUser.displayName}</p>
                      <p className="text-[9px] text-gray-400 truncate font-bold">{currentUser.email}</p>
                    </div>
                    <Link to="/profile" className="block px-6 py-2.5 text-xs font-black text-gray-500 hover:text-primary-600 hover:bg-primary-50 uppercase tracking-widest">Profile</Link>
                    <Link to="/orders" className="block px-6 py-2.5 text-xs font-black text-gray-500 hover:text-primary-600 hover:bg-primary-50 uppercase tracking-widest">My Orders</Link>
                    {userRole === "admin" && (
                      <Link to="/admin" className="block px-6 py-2.5 text-xs font-black text-primary-600 hover:bg-primary-50 uppercase tracking-widest">Admin Dashboard</Link>
                    )}
                    <button onClick={logout} className="w-full text-left px-6 py-2.5 text-xs font-black text-rose-500 hover:bg-rose-50 uppercase tracking-widest mt-2 border-t border-rose-50">Sign Out</button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="hidden lg:block bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest px-8 py-3 rounded-2xl hover:bg-primary-700 transition-all shadow-lavender">
                  Sign In
                </Link>
              )}

              {/* Hamburger Button */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 text-gray-900 bg-gray-50 rounded-2xl active:scale-90 transition-transform">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        {searchOpen && (
          <div className="px-4 pb-6 animate-slide-up border-t border-gray-50 pt-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Starbags..."
                className="flex-1 bg-gray-50 border-none rounded-2xl px-6 py-4 text-xs font-bold focus:ring-2 focus:ring-primary-500"
              />
              <button type="submit" className="bg-primary-600 text-white p-4 rounded-2xl"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></button>
            </form>
          </div>
        )}
      </nav>

      {/* Mobile Sidebar Menu */}
      <div className={`fixed inset-0 z-[60] lg:hidden transition-all duration-500 ${menuOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)}></div>
        <div className={`absolute left-0 top-0 bottom-0 w-4/5 max-w-sm bg-white shadow-2xl transition-transform duration-500 p-8 flex flex-col ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between mb-12">
             <div className="flex items-center gap-3">
               <img src={logo} alt="Starbags" className="h-10 w-auto" />
               <div className="text-xl font-black tracking-tight text-gray-900">Star<span className="text-primary-600">bags</span></div>
             </div>
             <button onClick={() => setMenuOpen(false)} className="p-2 bg-gray-100 rounded-xl"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg></button>
          </div>
          
          <div className="space-y-6 flex-1">
            {['Home', 'Shop', 'Bags', 'Wallets', 'Belts'].map((item) => (
              <Link 
                key={item} 
                to={item === 'Home' ? '/' : (item === 'Shop' ? '/shop' : `/shop?category=${item}`)} 
                onClick={() => setMenuOpen(false)}
                className="block text-2xl font-black text-gray-900 hover:text-primary-600 transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="pt-8 border-t border-gray-100">
             {currentUser ? (
               <div className="space-y-4">
                  <div className="flex items-center gap-4 mb-6">
                     <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-black text-xl">{currentUser.displayName?.charAt(0)}</div>
                     <div>
                        <p className="font-black text-gray-900">{currentUser.displayName}</p>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Member</p>
                     </div>
                  </div>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block font-black text-gray-500 uppercase tracking-widest text-xs py-2">Profile</Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="block font-black text-gray-500 uppercase tracking-widest text-xs py-2">Orders</Link>
                  {userRole === "admin" && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block font-black text-primary-600 uppercase tracking-widest text-xs py-2">Admin Panel</Link>}
                  <button onClick={logout} className="w-full text-left font-black text-rose-500 uppercase tracking-widest text-xs py-2 mt-4">Sign Out</button>
               </div>
             ) : (
               <Link to="/login" onClick={() => setMenuOpen(false)} className="block bg-primary-600 text-white text-center font-black uppercase tracking-widest text-xs py-5 rounded-3xl shadow-lavender">Sign In / Join</Link>
             )}
          </div>
        </div>
      </div>
    </>
  );
}
