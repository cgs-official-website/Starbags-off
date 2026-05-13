import React from "react";
import { Link } from "react-router-dom";
import logo from '../images/logo.png';

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-white pt-24 pb-12 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20 text-center md:text-left">
          {/* Brand Column */}
          <div className="space-y-8">
            <Link to="/" className="flex items-center justify-center md:justify-start gap-0 group">
              <img src={logo} alt="Starbags" className="h-24 md:h-36 w-20 md:w-32 object-contain object-left group-hover:scale-110 transition-all duration-700" />
              <span className="text-5xl md:text-6xl font-black tracking-tighter leading-none -ml-8 md:-ml-12">Star<span className="text-primary-500">bags</span></span>
            </Link>
            <div className="space-y-4 text-gray-500 font-bold text-sm leading-relaxed">
              <p className="max-w-xs mx-auto md:mx-0">
                Crafting heritage leather goods for the modern professional. Every stitch tells a story of tradition and quality.
              </p>
              <div className="pt-4 space-y-2">
                <p className="flex items-center justify-center md:justify-start gap-3">
                  <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Perundurai, Erode, Tamilnadu
                </p>
                <p className="flex items-center justify-center md:justify-start gap-3">
                  <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  +91 91508 86338
                </p>
                <p className="flex items-center justify-center md:justify-start gap-3">
                  <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  info@starbags.com
                </p>
              </div>
            </div>
          </div>

          {/* Collections Column */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-10 text-primary-500">The Collections</h4>
            <ul className="space-y-4">
              <li><Link to="/shop?category=Bags" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Artisan Bags</Link></li>
              <li><Link to="/shop?category=Wallets" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Slim Wallets</Link></li>
              <li><Link to="/shop?category=Belts" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Heritage Belts</Link></li>
              <li><Link to="/shop" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">New Arrivals</Link></li>
            </ul>
          </div>

          {/* Studio Column */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-10 text-primary-500">The Studio</h4>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">About the Craft</Link></li>
              <li><Link to="/contact" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/faq" className="text-gray-400 font-bold text-sm hover:text-white transition-colors">Artisan FAQs</Link></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-10 text-primary-500">Join the Vault</h4>
            <p className="text-gray-500 font-bold text-xs mb-8 leading-relaxed">
              Unlock early access to limited artisanal drops and exclusive events.
            </p>
            <div className="relative max-w-xs mx-auto md:mx-0">
              <input type="email" placeholder="ARTISAN EMAIL" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-[10px] font-black text-white focus:outline-none focus:border-primary-500 transition-colors uppercase tracking-widest placeholder:text-gray-600" />
              <button className="absolute right-2 top-2 bottom-2 bg-primary-600 px-4 rounded-xl hover:bg-primary-500 transition-all active:scale-95 shadow-lavender">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-white/5 text-center flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-gray-600 text-[9px] font-black uppercase tracking-[0.4em]">© 2026 Starbags Heritage Leather. All Rights Reserved.</p>
          <div className="flex gap-8">
             {['Privacy Policy', 'Terms of Heritage', 'Cookies'].map(p => (
               <a key={p} href="#" className="text-gray-700 hover:text-primary-500 font-black text-[8px] uppercase tracking-widest transition-colors">{p}</a>
             ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
