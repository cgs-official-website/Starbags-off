import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, getDocs, query, where, addDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviews, setReviews] = useState([]);
  const { addToCart } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const { currentUser } = useAuth();
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, "products", id));
        if (snap.exists()) {
          const p = { id: snap.id, ...snap.data() };
          setProduct(p);
          const relSnap = await getDocs(query(collection(db, "products"), where("category", "==", p.category), where("active", "==", true)));
          setRelated(relSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((r) => r.id !== id).slice(0, 4));
          const revSnap = await getDocs(collection(db, "products", id, "reviews"));
          setReviews(revSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity} item(s) added to cart!`);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate("/checkout");
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!currentUser) return toast.error("Please login to leave a review");
    const newReview = { 
      userName: currentUser.displayName || "Anonymous", 
      rating: reviewRating, 
      text: reviewText,
      createdAt: Timestamp.now()
    };
    const docRef = await addDoc(collection(db, "products", id, "reviews"), newReview);
    setReviews([{ id: docRef.id, ...newReview }, ...reviews]);
    setReviewText("");
    toast.success("Review submitted!");
  };

  if (loading) return <div className="flex items-center justify-center h-96"><div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!product) return <div className="text-center py-20"><p className="text-gray-500">Product not found.</p></div>;

  const images = product.images?.length ? product.images : [product.imageUrl].filter(Boolean);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-primary-600 transition-colors">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`} className="hover:text-primary-600 transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-800 dark:text-gray-200 font-medium truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-50 dark:bg-gray-900 rounded-2xl overflow-hidden mb-4 border border-gray-100 dark:border-gray-800">
            {images[activeImg] ? (
              <img src={images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-200">
                <svg className="w-24 h-24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${activeImg === i ? "border-indigo-500" : "border-transparent"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-indigo-100 text-indigo-700 text-xs font-medium px-3 py-1 rounded-full">{product.category}</span>
            {product.stock > 0 ? (
              <span className="bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">In Stock ({product.stock})</span>
            ) : (
              <span className="bg-red-100 text-red-700 text-xs font-medium px-3 py-1 rounded-full">Out of Stock</span>
            )}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-4 h-4 ${i < Math.round(product.rating || 0) ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-gray-500">{product.rating?.toFixed(1) || "0.0"} ({reviews.length} reviews)</span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-extrabold text-gray-900 dark:text-white">₹{product.price?.toLocaleString("en-IN")}</span>
            {product.originalPrice && (
              <span className="text-xl text-gray-400 line-through">₹{product.originalPrice?.toLocaleString("en-IN")}</span>
            )}
            {product.originalPrice && (
              <span className="bg-red-100 text-red-600 text-sm font-semibold px-2 py-0.5 rounded">
                Save ₹{(product.originalPrice - product.price).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {product.features?.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">Features</h3>
              <ul className="space-y-1">
                {product.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-green-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 text-gray-500 hover:text-gray-800 dark:hover:text-white text-lg">−</button>
              <span className="px-4 py-2 font-medium text-gray-800 dark:text-white min-w-[3rem] text-center">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-4 py-2 text-gray-500 hover:text-gray-800 dark:hover:text-white text-lg">+</button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 bg-white text-indigo-600 border-2 border-indigo-600 font-black uppercase tracking-widest py-4 px-6 rounded-2xl hover:bg-indigo-50 disabled:opacity-40 transition-all active:scale-95"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-[1.5] bg-indigo-600 text-white font-black uppercase tracking-widest py-4 px-6 rounded-2xl hover:bg-indigo-700 disabled:opacity-40 transition-all shadow-lavender active:scale-95"
            >
              Buy Now
            </button>
            <button
              onClick={() => { toggle(product); toast.success(isWishlisted(product.id) ? "Removed from wishlist" : "Added to wishlist!"); }}
              className={`p-4 border-2 rounded-2xl transition-all active:scale-95 ${isWishlisted(product.id) ? "border-pink-500 bg-pink-50 text-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.2)]" : "border-gray-100 text-gray-400 hover:border-pink-500 hover:text-pink-500"}`}
            >
              <svg className="w-6 h-6" fill={isWishlisted(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-xs text-gray-500">
            {[["🚚", "Free Shipping"], ["↩️", "30-day Returns"], ["🔒", "Secure Payment"]].map(([icon, label]) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <div className="text-lg mb-1">{icon}</div>
                <div>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            {reviews.length === 0 ? (
              <p className="text-gray-500">No reviews yet. Be the first!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-700 dark:text-primary-400 text-xs font-bold">
                        {r.userName?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">{r.userName}</p>
                        <div className="flex">{[...Array(5)].map((_, j) => <svg key={j} className={`w-3 h-3 ${j < r.rating ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>)}</div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{r.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
            <form onSubmit={handleReview} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((r) => (
                    <button key={r} type="button" onClick={() => setReviewRating(r)}>
                      <svg className={`w-6 h-6 ${r <= reviewRating ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience..."
                rows={4}
                required
                className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
              />
              <button type="submit" className="bg-primary-600 text-white font-black uppercase tracking-widest px-8 py-3 rounded-xl hover:bg-primary-700 transition-all text-[10px] shadow-lavender">
                Submit Review
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
