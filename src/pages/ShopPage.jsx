import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["All", "Bags", "Wallets", "Belts"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [sort, setSort] = useState("newest");
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // Fetch only active products
        const snap = await getDocs(query(collection(db, "products"), where("active", "==", true)));
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    let result = [...products];

    // 1. FILTER OUT SOLD OUT PRODUCTS (Requirement)
    result = result.filter((p) => Number(p.stock) > 0);

    // 2. Category Filter
    if (category !== "All") result = result.filter((p) => p.category === category);
    
    // 3. Search Filter
    if (search) {
      result = result.filter((p) => 
        p.name?.toLowerCase().includes(search.toLowerCase()) || 
        p.description?.toLowerCase().includes(search.toLowerCase())
      );
    }

    // 4. Price Filter
    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // 5. Sorting
    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
    else if (sort === "rating") result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else result.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    setFiltered(result);
  }, [products, category, search, sort, priceRange]);

  const handleCategory = (cat) => {
    setCategory(cat);
    if (cat !== "All") setSearchParams({ category: cat });
    else setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
          <div>
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">The Collection</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest mt-2">{filtered.length} Artisan Pieces Available</p>
          </div>
        
        <div className="flex-1 max-w-xl relative group">
          <svg className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search Starbags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-primary-50/50 dark:bg-gray-900/50 border border-primary-100 dark:border-gray-800 rounded-[2rem] focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all font-bold text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
          />
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
           <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex-1 lg:hidden bg-primary-50 text-primary-700 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] border border-primary-100 active:scale-95 transition-all"
          >
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="flex-1 md:flex-none bg-white dark:bg-gray-900 border border-primary-100 dark:border-gray-800 rounded-2xl px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-12">
        {/* Sidebar Filters */}
        <aside className={`${showFilters ? "fixed inset-0 z-[60] bg-white p-8 overflow-y-auto animate-slide-left" : "hidden"} lg:block lg:relative lg:w-72 shrink-0 lg:p-0 lg:bg-transparent`}>
          <div className="space-y-12 sticky top-24">
            {showFilters && (
              <div className="flex items-center justify-between lg:hidden mb-12">
                <span className="text-xl font-black tracking-tight text-gray-900 uppercase">Filters</span>
                <button onClick={() => setShowFilters(false)} className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg></button>
              </div>
            )}
            
            <div>
               <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest mb-6">Categories</h3>
               <div className="space-y-2">
                 {CATEGORIES.map((cat) => (
                   <button
                     key={cat}
                     onClick={() => handleCategory(cat)}
                     className={`w-full text-left px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                       category === cat ? "bg-primary-600 text-white shadow-lavender translate-x-2" : "text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600"
                     }`}
                   >
                     {cat}
                   </button>
                 ))}
               </div>
            </div>

            <div>
               <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest mb-6">Price Range</h3>
               <div className="space-y-6 px-2">
                 <div className="flex items-center justify-between text-[11px] font-black text-primary-600 uppercase tracking-tighter">
                   <span>₹{priceRange[0].toLocaleString("en-IN")}</span>
                   <span>₹{priceRange[1].toLocaleString("en-IN")}</span>
                 </div>
                 <input
                   type="range"
                   min="0"
                   max="100000"
                   step="1000"
                   value={priceRange[1]}
                   onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                   className="w-full accent-primary-600"
                 />
               </div>
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {[...Array(6)].map((_, i) => <div key={i} className="aspect-[4/5] bg-primary-50 rounded-[3rem] animate-pulse"></div>)}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-32 bg-primary-50/50 rounded-[3rem] border border-dashed border-primary-200">
               <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <svg className="w-10 h-10 text-primary-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </div>
               <p className="text-gray-900 font-black tracking-tight text-xl">The vault is quiet...</p>
               <p className="text-gray-500 font-bold text-sm mt-2">Adjust your filters or try a different search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
