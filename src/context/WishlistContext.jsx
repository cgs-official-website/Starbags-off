import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const WishlistContext = createContext();
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      getDoc(doc(db, "wishlists", currentUser.uid)).then((snap) => {
        if (snap.exists()) setWishlist(snap.data().items || []);
      });
    }
  }, [currentUser]);

  const save = async (items) => {
    setWishlist(items);
    if (currentUser) {
      await setDoc(doc(db, "wishlists", currentUser.uid), { items });
    }
  };

  const toggle = (product) => {
    const exists = wishlist.find((i) => i.id === product.id);
    save(exists ? wishlist.filter((i) => i.id !== product.id) : [...wishlist, product]);
  };

  const isWishlisted = (id) => wishlist.some((i) => i.id === id);

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
}
