import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import toast from "react-hot-toast";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success("Added to cart!");
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggle(product);
  };

  const handleMouseMove = (e) => {
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left;
    const y = e.clientY - card.top;
    const centerX = card.width / 2;
    const centerY = card.height / 2;
    const rotateX = (y - centerY) / 10;
    const rotateY = (centerX - x) / 10;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <Link 
      to={`/product/${product.id}`} 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ 
        transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        transition: 'transform 0.1s ease-out'
      }}
      className="group block relative bg-white dark:bg-gray-900 rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800 hover:shadow-2xl transition-all duration-500"
    >
      {/* 1. VIBRANT GRADIENT HEADER (Widened) */}
      <div className="relative aspect-square md:aspect-[4/3] bg-gradient-to-br from-primary-400 via-indigo-400 to-primary-700 p-10 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent)] opacity-50"></div>
        
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.4)] group-hover:scale-110 transition-transform duration-700 rotate-[-12deg] group-hover:rotate-0"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30">
            <svg className="w-20 h-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
        )}

        {/* Floating Heart Button */}
        <button
          onClick={handleWishlist}
          className={`absolute top-6 right-6 w-12 h-12 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 backdrop-blur-lg border border-white/20 z-20 ${
            isWishlisted(product.id) ? "bg-white text-rose-500 scale-110" : "bg-white/10 text-white hover:bg-white hover:text-primary-600"
          }`}
        >
          <svg className="w-6 h-6" fill={isWishlisted(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* 2. ENHANCED INFO SECTION */}
      <div className="p-8 space-y-6">
        <div className="space-y-3">
           <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tighter leading-tight group-hover:text-primary-600 transition-colors">{product.name}</h3>
           
           <div className="flex flex-wrap gap-3">
              <span className="px-4 py-1.5 border-2 border-gray-100 dark:border-gray-800 rounded-xl text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">{product.category}</span>
              <span className="px-4 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border border-primary-100 dark:border-primary-900/30">Artisan Build</span>
           </div>
        </div>

        <p className="text-gray-500 text-sm md:text-base leading-relaxed line-clamp-3 font-medium opacity-80">
          {product.description || "A masterclass in leather craftsmanship. This piece combines traditional heritage techniques with modern functional design for the modern traveler."}
        </p>

        {/* 3. PREMIUM FOOTER */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-gray-800">
           <div>
              <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em] mb-1">Price</p>
              <p className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{product.price?.toLocaleString("en-IN")}</p>
           </div>
           
           <button 
             onClick={handleAddToCart}
             className="bg-primary-600 text-white px-10 py-5 rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] hover:bg-primary-700 transition-all shadow-lavender active:scale-95 group-hover:px-12"
           >
             Add to cart
           </button>
        </div>
      </div>
    </Link>
  );
}
