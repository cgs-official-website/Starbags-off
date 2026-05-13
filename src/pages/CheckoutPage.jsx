import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, Timestamp, doc, updateDoc, increment, query, where, runTransaction, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod"); // 'cod' or 'online'
  
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: currentUser?.email || "", phone: "",
    address: "", city: "", state: "", zip: "", country: "India",
  });

  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [verifyingCoupon, setVerifyingCoupon] = useState(false);

  const shipping = cartTotal > 10000 ? 0 : 499;
  const tax = cartTotal * 0.12; // 12% GST
  
  const getDiscountedTotal = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percentage') {
      return (cartTotal * appliedCoupon.value) / 100;
    }
    return appliedCoupon.value;
  };

  const discountAmount = getDiscountedTotal();
  const total = cartTotal + shipping + tax - discountAmount;

  const handleInput = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Load Razorpay Script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const applyCoupon = async () => {
    if (!couponCode) return;
    setVerifyingCoupon(true);
    try {
      const q = query(collection(db, "coupons"), where("code", "==", couponCode.toUpperCase()), where("active", "==", true));
      const snap = await getDocs(q);
      if (snap.empty) {
        toast.error("Invalid or expired coupon");
      } else {
        const coupon = { id: snap.docs[0].id, ...snap.docs[0].data() };
        if (cartTotal < coupon.minSpend) {
          toast.error(`Minimum spend for this coupon is ₹${coupon.minSpend}`);
        } else {
          setAppliedCoupon(coupon);
          toast.success("Coupon applied!");
        }
      }
    } catch (e) {
      toast.error("Failed to verify coupon");
    } finally {
      setVerifyingCoupon(false);
    }
  };

  const handlePayment = async () => {
    if (paymentMethod === "cod") {
      await placeOrder("COD", "pending_cod");
    } else {
      initiateRazorpay();
    }
  };

  const initiateRazorpay = () => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Loaded securely from .env or Vercel environment variables
      amount: Math.round(total * 100),
      currency: "INR",
      name: "Starbags Leather",
      description: "Premium Leather Goods Purchase",
      image: "https://via.placeholder.com/128", // Optional: Shop Logo
      handler: async function (response) {
        // Payment successful
        await placeOrder("Razorpay", "paid", response.razorpay_payment_id);
      },
      prefill: {
        name: `${form.firstName} ${form.lastName}`,
        email: form.email,
        contact: form.phone
      },
      theme: {
        color: "#7C3AED" // Primary Lavender Color
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const placeOrder = async (method, paymentStatus, paymentId = null) => {
    setLoading(true);
    try {
      // Sequential ID Generation
      const orderNumber = await runTransaction(db, async (transaction) => {
        const metaRef = doc(db, "metadata", "orders");
        const metaSnap = await transaction.get(metaRef);
        let newCount = 1;
        if (metaSnap.exists()) {
          newCount = metaSnap.data().lastOrderNumber + 1;
        }
        transaction.set(metaRef, { lastOrderNumber: newCount }, { merge: true });
        return `SBORD${String(newCount).padStart(4, '0')}`;
      });

      const orderData = {
        orderNumber,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: `${form.firstName} ${form.lastName}`,
        items: cartItems,
        subtotal: cartTotal,
        shipping,
        tax,
        discount: discountAmount,
        couponUsed: appliedCoupon?.code || null,
        total,
        shippingAddress: { ...form },
        paymentMethod: method,
        paymentStatus: paymentStatus,
        paymentId: paymentId,
        status: "processing",
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const orderRef = await addDoc(collection(db, "orders"), orderData);
      
      // Update Stock
      for (const item of cartItems) {
        await updateDoc(doc(db, "products", item.id), { stock: increment(-item.quantity) });
      }

      clearCart();
      toast.success(method === "COD" ? "Order placed! Pay on delivery." : "Payment successful! Order placed.");
      navigate(`/order-confirmation/${orderRef.id}`);
    } catch (e) {
      console.error(e);
      toast.error("Failed to finalize order. Please contact support.");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Checkout</h1>
            <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest mt-2">Secure your premium selection</p>
          </div>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Steps */}
          <div className="flex items-center gap-4 bg-primary-50/50 dark:bg-primary-900/10 p-6 rounded-[2rem] border border-primary-100 dark:border-gray-800">
            {["Shipping", "Payment", "Review"].map((s, i) => (
              <React.Fragment key={s}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-black transition-all duration-500 ${step >= i + 1 ? "bg-primary-600 text-white shadow-lavender rotate-6" : "bg-white dark:bg-gray-800 text-gray-400"}`}>{i + 1}</div>
                  <span className={`text-xs font-black uppercase tracking-widest ${step >= i + 1 ? "text-gray-900 dark:text-white" : "text-gray-400"}`}>{s}</span>
                </div>
                {i < 2 && <div className={`flex-1 h-px ${step > i + 1 ? "bg-primary-600" : "bg-primary-200"}`}></div>}
              </React.Fragment>
            ))}
          </div>

          {/* Step 1: Shipping */}
          {step === 1 && (
            <div className="card-premium p-8 animate-slide-up">
              <h2 className="text-xl font-black text-gray-900 dark:text-white mb-8 tracking-tight">Shipping Information</h2>
              <div className="grid grid-cols-2 gap-6">
                {[["firstName","First Name"],["lastName","Last Name"],["email","Email","col-span-2"],["phone","Phone","col-span-2"],["address","Detailed Address","col-span-2"],["city","City"],["state","State"],["zip","PIN Code"],["country","Country"]].map(([name, label, cls]) => (
                  <div key={name} className={cls || ""}>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{label}</label>
                    <input name={name} value={form[name]} onChange={handleInput} placeholder={label} className="input-premium" />
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  if (!form.firstName || !form.address || !form.city || !form.phone) return toast.error("Please fill all required fields");
                  setStep(2);
                }}
                className="btn-primary w-full mt-10 py-4 text-lg"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {/* Step 2: Payment Method */}
          {step === 2 && (
            <div className="card-premium p-8 animate-slide-up">
              <h2 className="text-xl font-black text-gray-900 dark:text-white mb-8 tracking-tight">Select Payment Method</h2>
              <div className="space-y-4">
                <label className={`flex items-center gap-6 p-6 rounded-3xl border-2 transition-all cursor-pointer ${paymentMethod === 'cod' ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-800 hover:border-primary-200'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-6 h-6 accent-primary-600" />
                  <div className="flex-1">
                    <p className="text-lg font-black text-gray-900 dark:text-white">Cash on Delivery (COD)</p>
                    <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Pay when your leather arrives</p>
                  </div>
                  <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm text-primary-600">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  </div>
                </label>

                <label className={`flex items-center gap-6 p-6 rounded-3xl border-2 transition-all cursor-pointer ${paymentMethod === 'online' ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-800 hover:border-primary-200'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="w-6 h-6 accent-primary-600" />
                  <div className="flex-1">
                    <p className="text-lg font-black text-gray-900 dark:text-white">Online Payment</p>
                    <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Razorpay, UPI, Cards, Netbanking</p>
                  </div>
                  <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm text-primary-600">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                  </div>
                </label>
              </div>
              
              <div className="flex gap-4 mt-10">
                <button onClick={() => setStep(1)} className="px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all">Back</button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1 py-4 text-lg">Continue to Review</button>
              </div>
            </div>
          )}

          {/* Step 3: Final Review */}
          {step === 3 && (
            <div className="card-premium p-8 animate-slide-up">
              <h2 className="text-xl font-black text-gray-900 dark:text-white mb-8 tracking-tight">Confirm & Order</h2>
              <div className="bg-primary-50/50 dark:bg-primary-900/10 p-6 rounded-[2rem] border border-primary-100 dark:border-gray-800 mb-8">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ship to</span>
                    <button onClick={() => setStep(1)} className="text-[10px] font-black text-primary-600 uppercase">Change</button>
                 </div>
                 <p className="text-sm font-bold text-gray-900 dark:text-white">{form.firstName} {form.lastName}</p>
                 <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{form.address}, {form.city}, {form.zip}</p>
                 <div className="h-px bg-primary-100 my-4"></div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Payment</span>
                    <span className="text-[10px] font-black text-primary-700 uppercase tracking-widest bg-primary-100 px-3 py-1 rounded-full">{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay Online'}</span>
                 </div>
              </div>

              <div className="space-y-4 mb-10">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 items-center">
                    <div className="w-12 h-12 bg-primary-50 dark:bg-gray-800 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-gray-700">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-black text-gray-900 dark:text-white">{item.name}</p>
                      <p className="text-[9px] text-gray-400 font-bold uppercase">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-black text-gray-900 dark:text-white">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(2)} className="px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all">Back</button>
                <button onClick={handlePayment} disabled={loading} className="btn-primary flex-1 py-4 text-lg">
                  {loading ? "Processing..." : (paymentMethod === 'cod' ? "Confirm COD Order" : "Proceed to Payment")}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <div className="card-premium p-8 sticky top-24">
            <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6 tracking-tight">Order Summary</h3>
            
            <div className="mb-8 p-4 bg-primary-50 dark:bg-primary-900/10 rounded-2xl border border-primary-100 dark:border-gray-800">
               <label className="block text-[10px] font-black text-primary-600 dark:text-primary-400 uppercase tracking-widest mb-2">Promo Code</label>
               <div className="flex gap-2">
                 <input 
                   disabled={!!appliedCoupon}
                   value={couponCode} 
                   onChange={e => setCouponCode(e.target.value)} 
                   placeholder="CODE" 
                   className="input-premium"
                 />
                 <button 
                   onClick={appliedCoupon ? () => { setAppliedCoupon(null); setCouponCode(""); } : applyCoupon}
                   disabled={verifyingCoupon}
                   className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${appliedCoupon ? 'bg-rose-500 text-white' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
                 >
                   {verifyingCoupon ? "..." : (appliedCoupon ? "Apply" : "Apply")}
                 </button>
               </div>
               {appliedCoupon && <p className="text-[10px] text-emerald-600 font-bold mt-2 uppercase tracking-tight">✓ Coupon Applied: {appliedCoupon.code}</p>}
            </div>

            <div className="space-y-4 text-sm font-bold text-gray-500 dark:text-gray-400">
              <div className="flex justify-between"><span>Subtotal</span><span className="text-gray-900 dark:text-white">₹{cartTotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span className="text-emerald-600 font-black">FREE</span></div>
              <div className="flex justify-between"><span>GST (12%)</span><span className="text-gray-900 dark:text-white">₹{tax.toLocaleString("en-IN")}</span></div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="pt-6 border-t border-primary-50 dark:border-gray-800 mt-6">
                <div className="flex justify-between items-end">
                  <span className="text-xs uppercase tracking-[0.2em] font-black text-gray-400 dark:text-gray-500">Grand Total</span>
                  <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
