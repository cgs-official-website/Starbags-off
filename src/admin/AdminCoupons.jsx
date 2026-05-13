import React, { useEffect, useState } from "react";
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [form, setForm] = useState({ code: "", type: "percentage", value: "", minSpend: "", active: true });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "coupons"));
    setCoupons(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.code || !form.value) return toast.error("Code and value are required");
    setSaving(true);
    try {
      const data = {
        ...form,
        code: form.code.toUpperCase(),
        value: parseFloat(form.value),
        minSpend: parseFloat(form.minSpend || 0),
        updatedAt: Timestamp.now()
      };
      if (editCoupon) {
        await updateDoc(doc(db, "coupons", editCoupon.id), data);
        toast.success("Coupon updated!");
      } else {
        data.createdAt = Timestamp.now();
        await addDoc(collection(db, "coupons"), data);
        toast.success("Coupon created!");
      }
      setShowModal(false);
      load();
    } catch (e) {
      toast.error("Failed to save coupon");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon?")) return;
    await deleteDoc(doc(db, "coupons", id));
    toast.success("Coupon deleted");
    load();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Coupons & Discounts</h2>
          <p className="text-sm text-gray-500 font-medium">Manage promotional codes</p>
        </div>
        <button onClick={() => { setEditCoupon(null); setForm({ code: "", type: "percentage", value: "", minSpend: "", active: true }); setShowModal(true); }} className="btn-primary">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-48 bg-white rounded-3xl animate-pulse border border-primary-50"></div>)
        ) : coupons.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-primary-200">
            <p className="text-gray-400 font-bold">No coupons found. Create your first discount!</p>
          </div>
        ) : (
          coupons.map((coupon) => (
            <div key={coupon.id} className="card-premium p-6 relative group">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-primary-50 px-4 py-2 rounded-xl border border-primary-100">
                  <span className="font-black text-primary-700 tracking-widest text-lg">{coupon.code}</span>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditCoupon(coupon); setForm(coupon); setShowModal(true); }} className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                  <button onClick={() => handleDelete(coupon.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-3xl font-black text-gray-900">{coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`} <span className="text-sm text-gray-400 font-bold uppercase tracking-widest">OFF</span></p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Min. Spend: ₹{coupon.minSpend || 0}</p>
                <div className="pt-4 flex items-center justify-between">
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${coupon.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'}`}>
                    {coupon.active ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="p-8 bg-gradient-to-br from-primary-600 to-primary-800 text-white relative">
              <h3 className="text-2xl font-black tracking-tight">{editCoupon ? "Edit Coupon" : "Create Coupon"}</h3>
              <p className="text-primary-100 text-sm font-medium opacity-80">Define discount parameters</p>
              <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-white/50 hover:text-white"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Coupon Code</label>
                  <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="input-premium" placeholder="e.g. WELCOME10" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Type</label>
                    <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="input-premium">
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Value</label>
                    <input type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} className="input-premium" placeholder="10" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Min. Spend (₹)</label>
                  <input type="number" value={form.minSpend} onChange={e => setForm({...form, minSpend: e.target.value})} className="input-premium" placeholder="0" />
                </div>
                <label className="flex items-center gap-3 cursor-pointer group p-3 bg-primary-50/50 rounded-2xl border border-primary-100">
                  <input type="checkbox" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})} className="w-5 h-5 accent-primary-600 rounded-lg" />
                  <span className="text-sm font-bold text-gray-700">Set as Active</span>
                </label>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-4 text-lg">
                {saving ? "Saving..." : (editCoupon ? "Update Coupon" : "Create Coupon")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
