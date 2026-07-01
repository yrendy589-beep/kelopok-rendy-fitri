import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import SearchBar from "../components/SearchBar.jsx";
import FoodCard from "../components/FoodCard.jsx";
import { LoadingState, ErrorState } from "../components/States.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Home() {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [activeLabel, setActiveLabel] = useState("Menu Hari Ini");
  const { addToCart } = useCart();

  const loadFoods = useCallback(async (q = "") => {
    setStatus("loading");
    setFoods([]);
    setActiveLabel(q ? `Hasil untuk "${q}"` : "Menu Hari Ini");

    try {
      const { data } = await api.get("/foods", { params: q ? { q } : {} });
      const meals = Array.isArray(data?.meals) ? data.meals : [];
      setFoods(meals);
      setStatus("success");
      setActiveLabel(q ? `Hasil untuk "${q}"` : "Menu Hari Ini");
    } catch (err) {
      console.error(err);
      setFoods([]);
      setStatus("error");
      setActiveLabel("Menu Hari Ini");
    }
  }, []);

  useEffect(() => {
    loadFoods();
    
    async function loadCategories() {
      try {
        const { data } = await api.get("/categories");
        if (data.categories) {
          setCategories(data.categories);
        }
      } catch (error) {
        console.error("Gagal mengambil kategori:", error);
      }
    }
    loadCategories();
  }, [loadFoods]);

  const handleSearch = (q) => {
    setQuery(q);
    // Jika dikosongkan, reset ke 'Semua', jika tidak cek apakah cocok dengan kategori
    setActiveCategory(q === "" ? "Semua" : (categories.includes(q) ? q : "")); 
    loadFoods(q.trim());
  };
  
  const handleCategoryClick = (cat) => {
    const newQuery = cat === "Semua" ? "" : cat;
    setQuery(newQuery);
    setActiveCategory(cat);
    loadFoods(newQuery);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-leaf px-5 pb-20 pt-14 text-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center">
          <span className="rounded-full border border-cream/20 px-3 py-1 font-mono text-xs uppercase tracking-widest text-gold">
            Warung Digital
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
            Lapar? Tinggal <span className="text-gold">CariMakan</span>.
          </h1>
          <p className="max-w-md font-body text-cream/75">
            Jelajahi berbagai pilihan menu lezat, dari makanan berat hingga
            minuman segar — pilih favoritmu dan pesan langsung dalam hitungan detik!
          </p>
          <SearchBar
            value={query}
            onChange={handleSearch}
            onSubmit={handleSearch}
          />
        </div>
      </section>

      {/* Menu grid */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleCategoryClick("Semua")}
              className={`rounded-full px-5 py-2.5 font-body text-sm font-semibold transition-all active:translate-y-1 active:shadow-none ${
                activeCategory === "Semua"
                  ? "bg-gold text-ink shadow-[0_4px_0_0_#c48625] translate-y-0"
                  : "bg-paper text-ink/70 shadow-[0_4px_0_0_#e2d6c1] hover:bg-cream hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_#e2d6c1]"
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                className={`rounded-full px-5 py-2.5 font-body text-sm font-semibold transition-all active:translate-y-1 active:shadow-none ${
                  activeCategory === cat
                    ? "bg-gold text-ink shadow-[0_4px_0_0_#c48625] translate-y-0"
                    : "bg-paper text-ink/70 shadow-[0_4px_0_0_#e2d6c1] hover:bg-cream hover:-translate-y-0.5 hover:shadow-[0_6px_0_0_#e2d6c1]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {activeLabel}
          </h2>
          {status === "success" && (
            <span className="font-mono text-xs text-ink/50">
              {foods.length} menu
            </span>
          )}
        </div>

        {status === "loading" && <LoadingState />}
        {status === "error" && (
          <ErrorState
            message="Gagal memuat data dari supplier. Periksa koneksi backend."
            onRetry={() => loadFoods(query)}
          />
        )}
        {status === "success" && foods.length === 0 && (
          <p className="py-16 text-center font-body text-ink/60">
            Tidak ada menu yang cocok dengan pencarianmu.
          </p>
        )}
        {status === "success" && foods.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {foods.map((food) => (
              <FoodCard key={food.id} food={food} onAdd={addToCart} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
