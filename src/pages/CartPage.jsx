import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const shipping = cartTotal > 50 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Shopping Cart ({cartItems.length})</h1>
          <button onClick={clearCart} className="text-red-500 dark:text-red-400 text-[10px] font-black uppercase tracking-widest hover:text-red-600">Clear all items</button>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 flex gap-6 shadow-sm transition-all duration-500">
              <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden shrink-0 border border-gray-100 dark:border-gray-700">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.id}`} className="font-black text-gray-800 dark:text-gray-200 text-sm hover:text-primary-600 line-clamp-2 uppercase tracking-tight">{item.name}</Link>
                <p className="text-xs text-gray-400 mt-0.5">{item.category}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-950">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-4 py-2 text-gray-500 hover:text-gray-800 dark:hover:text-white">−</button>
                    <span className="px-4 py-2 text-xs font-black text-gray-800 dark:text-white min-w-[2.5rem] text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-4 py-2 text-gray-500 hover:text-gray-800 dark:hover:text-white">+</button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-gray-900 dark:text-white">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 p-8 sticky top-24 shadow-xl transition-all duration-500">
            <h2 className="font-black text-gray-900 dark:text-white text-lg mb-8 uppercase tracking-tighter">Order Summary</h2>
            <div className="space-y-4 text-[11px] font-bold uppercase tracking-widest">
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Subtotal ({cartItems.reduce((s,i) => s+i.quantity,0)} items)</span>
                <span className="text-gray-900 dark:text-white font-black">₹{cartTotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-emerald-500 font-black">FREE</span> : `₹${shipping.toLocaleString("en-IN")}`}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-gray-400">
                <span>Tax (8%)</span>
                <span className="text-gray-900 dark:text-white font-black">₹{tax.toLocaleString("en-IN")}</span>
              </div>
              {cartTotal < 5000 && (
                <p className="text-[9px] text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 rounded-xl px-4 py-3 font-black tracking-widest">
                  Add ₹{(5000 - cartTotal).toLocaleString("en-IN")} more for FREE SHIPPING
                </p>
              )}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-6 flex justify-between font-black text-gray-900 dark:text-white text-xl uppercase tracking-tighter">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
            <button
              onClick={() => {
                if (!currentUser) navigate("/login");
                else navigate("/checkout");
              }}
              className="w-full mt-8 bg-gray-950 dark:bg-primary-600 text-white font-black uppercase tracking-[0.2em] py-5 rounded-[1.5rem] hover:bg-primary-600 dark:hover:bg-primary-700 transition-all shadow-xl active:scale-95 text-[10px]"
            >
              {currentUser ? "Proceed to Checkout" : "Login to Checkout"}
            </button>
            <Link to="/shop" className="block text-center text-sm text-indigo-600 mt-3 hover:text-indigo-700">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
