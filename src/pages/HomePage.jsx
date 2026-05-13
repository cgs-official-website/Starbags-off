import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [activeBanner, setActiveBanner] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Banners
    const unsubBanners = onSnapshot(collection(db, "banners"), (snap) => {
      const allBanners = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setBanners(allBanners.filter(b => b.active !== false).slice(0, 3));
    });

    // 2. Recent Products (Filter Sold Out & Limit 10)
    const unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
      const allProducts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const available = allProducts.filter(p => p.active !== false && Number(p.stock) > 0);
      const sorted = available.sort((a, b) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
      setFeaturedProducts(sorted.slice(0, 10));
    });

    // 3. Coupons
    const unsubCoupons = onSnapshot(collection(db, "coupons"), (snap) => {
      const allCoupons = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCoupons(allCoupons.filter(c => c.active !== false).slice(0, 3));
      setLoading(false);
    });

    return () => {
      unsubBanners();
      unsubProducts();
      unsubCoupons();
    };
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners]);

  return (
    <div className="space-y-16 md:space-y-32 pb-24 animate-fade-in bg-white dark:bg-gray-950 transition-colors duration-500 overflow-hidden">
      {/* 1. CINEMATIC FULL-WIDTH HERO BANNER */}
      <section className="relative h-[400px] md:h-[600px] lg:h-[750px] overflow-hidden bg-gray-950 shadow-2xl">
        {banners.length > 0 ? (
          <div className="h-full relative">
            {banners.map((banner, index) => (
              <div key={banner.id} className={`absolute inset-0 transition-all duration-1000 transform ${index === activeBanner ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-110 z-0'}`}>
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover object-center opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center text-center px-4 bg-gradient-to-t from-black/90 via-black/20 to-transparent">
                  <div className="max-w-5xl">
                    <p className="text-primary-400 font-black uppercase tracking-[0.5em] mb-4 md:mb-8 animate-slide-up text-[8px] md:text-sm">{banner.subtitle}</p>
                    <h1 className="text-3xl md:text-7xl lg:text-9xl font-black text-white tracking-tighter mb-8 md:mb-14 animate-slide-up leading-tight md:leading-none">{banner.title}</h1>
                    <Link to={banner.link || "/shop"} className="inline-flex items-center gap-3 bg-primary-600 text-white px-8 py-4 md:px-16 md:py-6 rounded-2xl md:rounded-full font-black uppercase tracking-[0.3em] hover:bg-primary-700 transition-all shadow-lavender group text-[8px] md:text-sm">
                      Explore Collection
                      <svg className="w-4 h-4 md:w-6 md:h-6 group-hover:translate-x-2 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            {banners.length > 1 && (
              <div className="absolute bottom-8 md:bottom-16 left-1/2 -translate-x-1/2 z-20 flex gap-3 md:gap-6">
                {banners.map((_, i) => (
                  <button key={i} onClick={() => setActiveBanner(i)} className={`h-1 md:h-2 rounded-full transition-all duration-500 ${i === activeBanner ? 'bg-primary-500 w-12 md:w-32 shadow-[0_0_30px_rgba(124,58,237,0.7)]' : 'bg-white/20 w-6 md:w-12 hover:bg-white/40'}`} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center bg-gray-950 text-center p-6">
             <div className="max-w-4xl">
                <p className="text-primary-500 font-black uppercase tracking-[0.5em] mb-4 text-[10px] md:text-sm">Artisan Excellence</p>
                <h1 className="text-5xl md:text-9xl font-black text-white tracking-tighter mb-10">Premium Leather</h1>
                <Link to="/shop" className="btn-primary py-6 px-16 text-xs md:text-lg">Discover Vault</Link>
             </div>
          </div>
        )}
      </section>

      {/* 2. CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="text-center mb-12 md:mb-20">
            <h2 className="text-3xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-none mb-6">The Selection</h2>
            <p className="text-gray-400 font-black uppercase tracking-[0.4em] text-[8px] md:text-[10px]">Mastercrafted leather classifications</p>
         </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {[
              { name: "Artisan Bags", path: "/shop?category=Bags", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z", color: "from-primary-50 to-indigo-50 dark:from-primary-950/20 dark:to-indigo-950/20", text: "Luxury Carry" },
              { name: "Slim Wallets", path: "/shop?category=Wallets", icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z", color: "from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20", text: "Minimalist Craft" },
              { name: "Heritage Belts", path: "/shop?category=Belts", icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z", color: "from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20", text: "Timeless Fit" }
            ].map((cat, i) => (
              <Link key={i} to={cat.path} className={`group relative bg-gradient-to-br ${cat.color} rounded-[3rem] p-10 md:p-14 flex flex-col items-center justify-center transition-all duration-700 hover:-translate-y-3 hover:shadow-2xl border-2 border-white dark:border-gray-800`}>
                <div className="w-20 h-20 md:w-32 md:h-32 bg-white dark:bg-gray-900 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  <svg className="w-10 h-10 md:w-14 md:h-14 text-gray-900 dark:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={cat.icon} /></svg>
                </div>
                <h3 className="text-2xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight">{cat.name}</h3>
                <p className="text-primary-600 font-black uppercase tracking-widest text-[9px] md:text-[11px] mt-2 opacity-60">{cat.text}</p>
              </Link>
            ))}
         </div>
      </section>

      {/* 3. RECENT PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-20 gap-6">
          <div>
            <h2 className="text-3xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-none">New In Vault</h2>
            <p className="text-gray-400 font-black uppercase tracking-[0.3em] mt-4 text-[8px] md:text-[10px]">The 10 most recent leather masterpieces</p>
          </div>
          <Link to="/shop" className="group flex items-center gap-6 bg-primary-50 dark:bg-primary-900/10 px-8 py-4 md:px-14 md:py-6 rounded-2xl md:rounded-full transition-all border border-primary-100 dark:border-primary-900/20 w-fit">
            <span className="text-primary-700 dark:text-primary-400 font-black uppercase tracking-widest text-[10px] md:text-sm">Explore Collection</span>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-primary-600 rounded-full flex items-center justify-center group-hover:translate-x-3 transition-transform shadow-lg">
               <svg className="w-4 h-4 md:w-5 md:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </div>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {[...Array(6)].map((_, i) => <div key={i} className="aspect-square bg-primary-50 rounded-[3rem] animate-pulse"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-16">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. PREMIUM VOUCHERS (With Dotted Code Border) */}
      {coupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="bg-primary-600 rounded-[3rem] md:rounded-[5rem] p-10 md:p-24 relative overflow-hidden shadow-lavender">
              <div className="relative z-10 text-center mb-12 md:mb-20">
                 <h2 className="text-3xl md:text-7xl font-black text-white tracking-tighter mb-6">Artisan Vouchers</h2>
                 <p className="text-primary-100 font-black uppercase tracking-widest text-[10px] md:text-sm opacity-80">Swipe to reveal exclusive drops</p>
              </div>
              
              <div className="flex md:grid md:grid-cols-3 gap-8 md:gap-12 overflow-x-auto pb-8 md:pb-0 scrollbar-hide snap-x relative z-10">
                 {coupons.map((coupon) => (
                    <div key={coupon.id} className="min-w-[300px] md:min-w-0 snap-center relative bg-white rounded-[2.5rem] p-10 md:p-14 flex flex-col items-center justify-center border-t-[12px] border-primary-400 group transition-all hover:-translate-y-4">
                       <div className="absolute -left-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary-600 rounded-full shadow-inner"></div>
                       <div className="absolute -right-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary-600 rounded-full shadow-inner"></div>
                       
                       <div className="text-center space-y-6 w-full">
                          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Redeemable Code</p>
                          
                          {/* UPDATED: DOTTED BORDER FOR CODE */}
                          <div className="bg-primary-50/50 text-primary-600 px-8 py-4 rounded-2xl font-black tracking-[0.2em] md:text-xl border-4 border-dotted border-primary-300 group-hover:scale-105 transition-transform">
                             {coupon.code}
                          </div>
                          
                          <div className="py-6 border-y border-gray-100 w-full">
                             <h3 className="text-6xl md:text-7xl font-black text-gray-900 leading-none tracking-tighter">{coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`}</h3>
                             <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] mt-4">OFF ARTISAN GOODS</p>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </section>
      )}

      {/* 5. SERVICES */}
      <section className="bg-gray-50 dark:bg-gray-900/40 py-32 md:py-48 transition-colors duration-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-24">
             <h2 className="text-3xl md:text-7xl font-black text-gray-900 dark:text-white tracking-tight leading-none mb-8">Our Services</h2>
             <p className="text-gray-400 font-black uppercase tracking-[0.5em] text-[10px] md:text-sm">The Starbags Quality Promise</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-20">
            {[
              { title: "Bespoke Fitting", icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" },
              { title: "Express Dispatch", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
              { title: "Leather Care", icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.638.319a2 2 0 01-.894.223h-1.24a2 2 0 01-.894-.223l-.638-.319a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547l-1.162 1.162a2 2 0 00.597 3.32l2.302.767a6 6 0 003.8 0l2.302-.767a2 2 0 00.597-3.32l-1.162-1.162z" },
              { title: "Lifetime Vault", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04" }
            ].map((s, i) => (
              <div key={i} className="group">
                <div className="w-16 h-16 md:w-28 md:h-28 bg-white dark:bg-gray-800 rounded-[2rem] flex items-center justify-center mx-auto mb-10 shadow-premium group-hover:-translate-y-4 transition-all">
                  <svg className="w-8 h-8 md:w-14 md:h-14 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={s.icon} /></svg>
                </div>
                <h3 className="text-[11px] md:text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter">{s.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
