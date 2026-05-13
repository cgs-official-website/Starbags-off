import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      getDoc(doc(db, "carts", currentUser.uid)).then((snap) => {
        if (snap.exists()) setCartItems(snap.data().items || []);
      });
    } else {
      const local = localStorage.getItem("cart");
      if (local) setCartItems(JSON.parse(local));
    }
  }, [currentUser]);

  const saveCart = async (items) => {
    setCartItems(items);
    if (currentUser) {
      await setDoc(doc(db, "carts", currentUser.uid), { items });
    } else {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  };

  const addToCart = (product, qty = 1) => {
    const exists = cartItems.find((i) => i.id === product.id);
    let updated;
    if (exists) {
      updated = cartItems.map((i) =>
        i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
      );
    } else {
      updated = [...cartItems, { ...product, quantity: qty }];
    }
    saveCart(updated);
  };

  const removeFromCart = (id) => saveCart(cartItems.filter((i) => i.id !== id));

  const updateQuantity = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    saveCart(cartItems.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const clearCart = () => saveCart([]);

  const cartTotal = cartItems.reduce(
    (sum, i) => sum + i.price * i.quantity, 0
  );
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart: cartItems, cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
}
