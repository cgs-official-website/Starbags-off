import React, { useEffect, useState, useRef } from "react";
import { collection, addDoc, updateDoc, deleteDoc, doc, Timestamp, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title: "", subtitle: "", link: "", active: true, imageUrl: "" });
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "banners"), (snap) => {
      setBanners(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Enforce exact dimensions for all screens: 1600x900 (16:9)
        const canvas = document.createElement("canvas");
        const TARGET_WIDTH = 1600; 
        const TARGET_HEIGHT = 900;
        canvas.width = TARGET_WIDTH;
        canvas.height = TARGET_HEIGHT;

        const ctx = canvas.getContext("2d");
        // Center crop and cover logic to ensure perfect fit
        const scale = Math.max(TARGET_WIDTH / img.width, TARGET_HEIGHT / img.height);
        const x = (TARGET_WIDTH / 2) - (img.width / 2) * scale;
        const y = (TARGET_HEIGHT / 2) - (img.height / 2) * scale;
        
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7); 
        setForm({ ...form, imageUrl: dataUrl });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    if (banners.length >= 3) {
      return toast.error("Maximum limit of 3 banners reached.");
    }
    setEditId(null);
    setForm({ title: "", subtitle: "", link: "", active: true, imageUrl: "" });
    setShowModal(true);
  };

  const openEdit = (banner) => {
    setEditId(banner.id);
    setForm({ ...banner });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.imageUrl) return toast.error("Please provide a banner image");
    setSaving(true);
    try {
      const data = { ...form, updatedAt: Timestamp.now() };
      if (editId) {
        await updateDoc(doc(db, "banners", editId), data);
        toast.success("Banner updated!");
      } else {
        data.createdAt = Timestamp.now();
        await addDoc(collection(db, "banners"), data);
        toast.success("Banner published!");
      }
      setShowModal(false);
    } catch (e) {
      toast.error("Failed to save. Check image size.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this banner?")) return;
    await deleteDoc(doc(db, "banners", id));
    toast.success("Banner removed");
  };

  return (
    <div className="animate-fade-in pb-20">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Offer Banners</h2>
          <p className="text-sm text-primary-600 font-black uppercase tracking-widest mt-1">HD Standardized (1600x900)</p>
        </div>
        <button 
          onClick={openAdd} 
          disabled={banners.length >= 3}
          className={`btn-primary px-8 py-4 shadow-lavender ${banners.length >= 3 ? 'opacity-50 grayscale' : ''}`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          New Banner
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10">
        {loading ? (
          [...Array(2)].map((_, i) => <div key={i} className="aspect-video bg-white rounded-[3rem] animate-pulse border border-primary-50"></div>)
        ) : banners.length === 0 ? (
          <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-primary-100">
            <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-xs">The artisan collection is empty.</p>
          </div>
        ) : (
          banners.map((banner) => (
            <div key={banner.id} className="relative group overflow-hidden rounded-[3rem] bg-white shadow-premium border border-primary-50">
              <div className="aspect-video w-full bg-gray-100">
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent flex items-center p-8 md:p-16">
                <div className="max-w-xl">
                  <p className="text-primary-400 font-black uppercase tracking-[0.4em] text-xs mb-3">{banner.subtitle}</p>
                  <h3 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-8 leading-tight">{banner.title}</h3>
                  <div className="flex gap-4">
                    <button onClick={() => openEdit(banner)} className="bg-white/20 backdrop-blur-xl text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/30 transition-all">Edit</button>
                    <button onClick={() => handleDelete(banner.id)} className="bg-rose-500 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20">Delete</button>
                  </div>
                </div>
              </div>
              <div className="absolute top-8 right-8">
                <div className={`px-4 py-2 rounded-full text-[8px] font-black uppercase tracking-widest ${banner.active ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'} backdrop-blur-md`}>
                   {banner.active ? 'Live' : 'Hidden'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up border border-white">
            <div className="p-10 bg-gradient-to-br from-primary-600 to-primary-800 text-white relative">
              <h3 className="text-3xl font-black tracking-tighter">{editId ? "Refine Masterpiece" : "New Collection Banner"}</h3>
              <p className="text-primary-100 text-xs font-bold uppercase tracking-widest opacity-80 mt-2">Dimensions will be auto-set to 1600x900</p>
              <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-white/50 hover:text-white transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={handleSave} className="p-10 space-y-8">
              <div onClick={() => fileRef.current?.click()} className="aspect-video border-4 border-dashed border-primary-50 rounded-[2rem] flex flex-col items-center justify-center overflow-hidden bg-primary-50/50 shadow-inner cursor-pointer hover:bg-primary-100/50 transition-all relative group">
                {form.imageUrl ? (
                  <img src={form.imageUrl} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm"><svg className="w-10 h-10 text-primary-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Drop Artisan Image Here</p>
                  </div>
                )}
                 <div className="absolute inset-0 bg-primary-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-sm">
                    <p className="text-white text-[10px] font-black uppercase tracking-[0.4em]">Replace Banner</p>
                 </div>
              </div>
              <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="label-premium">Collection Title</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-premium" placeholder="e.g. The Heritage Series" required />
                </div>
                <div>
                  <label className="label-premium">Short Tagline</label>
                  <input value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} className="input-premium" placeholder="e.g. Crafted for Generations" />
                </div>
                <div>
                  <label className="label-premium">Action Link</label>
                  <input value={form.link} onChange={e => setForm({...form, link: e.target.value})} className="input-premium" placeholder="/shop" />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-5 text-xl shadow-lavender uppercase tracking-[0.2em]">
                {saving ? "Publishing..." : (editId ? "Update Series" : "Publish to Vault")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
