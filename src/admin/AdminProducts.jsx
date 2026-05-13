import React, { useEffect, useState, useRef } from "react";
import { collection, addDoc, updateDoc, deleteDoc, doc, Timestamp, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import toast from "react-hot-toast";

const CATEGORIES = ["Bags", "Wallets", "Belts", "Other"];
const EMPTY_FORM = { name: "", description: "", price: "", originalPrice: "", category: "Bags", stock: "", active: true, imageUrl: "" };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const fileRef = useRef();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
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
        // Resize image to keep Firestore document size small (under 1MB)
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Convert to quality-compressed JPEG Base64 string
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        setForm({ ...form, imageUrl: dataUrl });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock || !form.imageUrl) return toast.error("Required fields missing (Name, Price, Stock, Image)");
    setSaving(true);
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
        stock: parseInt(form.stock),
        updatedAt: Timestamp.now(),
      };
      if (editProduct) {
        await updateDoc(doc(db, "products", editProduct.id), data);
        toast.success("Product updated!");
      } else {
        data.createdAt = Timestamp.now();
        await addDoc(collection(db, "products"), data);
        toast.success("Product added!");
      }
      setShowModal(false);
    } catch (e) {
      console.error(e);
      toast.error("Failed to save product. If the image is too large, try a smaller one.");
    } finally {
      setSaving(false);
    }
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditProduct(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ ...p, active: p.active !== false });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await deleteDoc(doc(db, "products", id));
    toast.success("Product deleted");
  };

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || p.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Product Catalog</h2>
          <p className="text-sm text-gray-500 font-medium">Upload from device (No Firebase Storage required)</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Product
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-primary-50 shadow-premium overflow-hidden">
        <div className="p-6 border-b border-primary-50 flex flex-wrap gap-4 items-center justify-between">
           <div className="relative group flex-1 max-w-md">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-primary-50/50 border border-primary-100 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
             </div>
             <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="bg-white border border-primary-100 rounded-2xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left bg-primary-50/50">
                <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Identity</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Classification</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Price (₹)</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-center">Stock</th>
                <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-50/50">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-primary-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary-50 rounded-2xl overflow-hidden shadow-sm p-0.5 border border-primary-100">
                        {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover rounded-xl" /> : <div className="w-full h-full flex items-center justify-center text-primary-200"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>}
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-900 group-hover:text-primary-600 transition-colors">{p.name}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{p.id.slice(-8).toUpperCase()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="bg-primary-50 text-primary-600 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border border-primary-100">{p.category}</span>
                  </td>
                  <td className="px-6 py-5 text-right font-black text-gray-900">₹{p.price?.toLocaleString("en-IN")}</td>
                  <td className="px-6 py-5 text-center">
                    <span className={`text-[10px] font-black ${p.stock <= 5 ? 'text-rose-500' : 'text-gray-900'}`}>{p.stock} Units</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(p)} className="p-2 text-primary-600 hover:bg-primary-100 rounded-xl transition-all"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                      <button onClick={() => handleDelete(p.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up">
            <div className="p-8 bg-gradient-to-br from-primary-600 to-primary-800 text-white relative">
              <h3 className="text-2xl font-black tracking-tight">{editProduct ? "Edit Product" : "New Product"}</h3>
              <p className="text-primary-100 text-sm font-medium opacity-80">Select a file from your device</p>
              <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-white/50 hover:text-white"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                 <div className="col-span-2">
                    <div onClick={() => fileRef.current?.click()} className="aspect-video bg-primary-50 rounded-3xl border-4 border-dashed border-primary-100 flex flex-col items-center justify-center cursor-pointer hover:bg-primary-100/50 transition-all overflow-hidden relative group">
                       {form.imageUrl ? (
                         <img src={form.imageUrl} className="w-full h-full object-cover" />
                       ) : (
                         <div className="text-center">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm"><svg className="w-8 h-8 text-primary-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Select Product Media</p>
                         </div>
                       )}
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <p className="text-white text-[10px] font-black uppercase tracking-widest">Change Image</p>
                       </div>
                    </div>
                    <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                 </div>
                 <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Product Name</label>
                    <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-premium" placeholder="e.g. Vintage Leather Messenger" required />
                 </div>
                 <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="input-premium" rows={3} placeholder="Crafted for the modern professional..." />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Market Price (₹)</label>
                    <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="input-premium" placeholder="9999" required />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Original Price (₹)</label>
                    <input type="number" value={form.originalPrice} onChange={e => setForm({...form, originalPrice: e.target.value})} className="input-premium" placeholder="12999" />
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Classification</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="input-premium">
                       {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Inventory Stock</label>
                    <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="input-premium" placeholder="50" required />
                 </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-4 text-lg shadow-lavender">
                {saving ? "Generating Masterpiece..." : (editProduct ? "Update Portfolio" : "Publish Product")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
