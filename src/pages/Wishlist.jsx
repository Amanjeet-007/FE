import { useState, useEffect, useCallback, useMemo } from "react";
import { ShoppingBag, Star, X } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { ProductGridSkeleton } from "../components/ui/Skeletons";
import { sizedImage } from "../utils/image";
import EmptyState from "../components/ui/EmptyState";
import { toast } from "../components/ui/toast";
import { useDispatch } from "react-redux";
import { refreshCart, setWishlist, markWishlist } from "../redux/features/shop";
import { getWishlist, removeFromWishlist } from "../Api/wishlist";
import { addToCart } from "../Api/cart";
import useSession from "../hooks/useSession";
import { Link, useNavigate } from "react-router-dom";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movingAll, setMovingAll] = useState(false);

  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      const items = await getWishlist();
      setWishlistItems(items || []);
    } catch (err) {
      console.error("Wishlist load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Stable dependency on userId
  useEffect(() => {
    if (!userId) {
      navigate("/auth");
      return;
    }
    loadWishlist();
  }, [userId, loadWishlist, navigate]);

  const handleMoveAllToCart = async () => {
    if (wishlistItems.length === 0) return;
    try {
      setMovingAll(true);
      for (const item of wishlistItems) {
        await addToCart(item._id, 1);
        await removeFromWishlist(item._id);
      }
      setWishlistItems([]);
      dispatch(setWishlist([]));
      dispatch(refreshCart());
      toast.success("Moved to your bag");
      navigate("/cart");
    } catch (e) {
      toast.error(e?.message || "Could not move every item");
      loadWishlist();
    } finally {
      setMovingAll(false);
    }
  };

  const [sort, setSort] = useState("recent");
  const [busyId, setBusyId] = useState(null);

  const sorted = useMemo(() => {
    const list = [...wishlistItems];
    if (sort === "recent") return list.reverse();
    if (sort === "price_asc") return list.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") return list.sort((a, b) => b.price - a.price);
    return list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }, [wishlistItems, sort]);

  const removeOne = async (item) => {
    setBusyId(item._id);
    try {
      await removeFromWishlist(item._id);
      dispatch(markWishlist({ id: item._id, saved: false }));
      setWishlistItems((prev) => prev.filter((p) => p._id !== item._id));
      toast.success("Removed from wishlist");
    } catch (e) {
      toast.error(e?.message || "Could not remove item");
    } finally {
      setBusyId(null);
    }
  };

  const moveOne = async (item) => {
    setBusyId(item._id);
    try {
      await addToCart(item._id, 1);
      await removeFromWishlist(item._id);
      dispatch(markWishlist({ id: item._id, saved: false }));
      dispatch(refreshCart());
      setWishlistItems((prev) => prev.filter((p) => p._id !== item._id));
      toast.success("Moved to your bag", { action: { to: "/cart", label: "View bag" } });
    } catch (e) {
      toast.error(e?.message || "Could not move item");
    } finally {
      setBusyId(null);
    }
  };

  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-[#121417] dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
        <nav aria-label="Breadcrumb" className="text-sm text-[#6B7280]">
          <Link to="/" className="hover:text-[#D9532F]">Home</Link> <span aria-hidden="true">/</span> <span className="text-[#121417] dark:text-white">Saved Items</span>
        </nav>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold">
            My Wishlist <span className="text-lg font-normal text-[#6B7280]">({wishlistItems.length} {wishlistItems.length === 1 ? "Item" : "Items"})</span>
          </h1>
          {wishlistItems.length > 0 && (
            <button
              onClick={handleMoveAllToCart}
              disabled={movingAll}
              className="self-start sm:self-auto min-h-10 px-5 rounded-lg bg-[#D9532F] hover:bg-[#B8431F] text-white text-sm font-medium flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ShoppingBag size={15} />
              {movingAll ? "Moving to Bag..." : "Move All to Bag"}
            </button>
          )}
        </div>

        {wishlistItems.length > 0 && (
          <div className="mt-4 flex items-center justify-end gap-2 text-sm text-[#6B7280]">
            <label htmlFor="wl-sort">Sort by:</label>
            <select
              id="wl-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="min-h-10 px-3 rounded-lg border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B20] text-[#121417] dark:text-white text-sm"
            >
              <option value="recent">Recently Added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div>
        )}

        <div className="mt-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
              <ProductGridSkeleton count={5} />
            </div>
          ) : wishlistItems.length > 0 ? (
            <ul className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
              {sorted.map((item) => {
                const original = item.originalPrice || 0;
                const pct = item.discountPercent || (original > item.price ? Math.round(((original - item.price) / original) * 100) : 0);
                const soldOut = item.stock <= 0;
                return (
                  <li key={item._id} className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10 rounded-xl overflow-hidden flex flex-col">
                    <div className="relative aspect-square bg-[#F3F4F6] dark:bg-slate-800">
                      <Link to={`/productDetails/${item._id}`} aria-label={item.name}>
                        <img
                          src={sizedImage(item.images?.[0]?.name || FALLBACK_IMG, 400)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full object-cover ${soldOut ? "grayscale opacity-70" : ""}`}
                        />
                      </Link>
                      {pct > 0 && !soldOut && (
                        <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-[#D9532F] text-white text-[10px] font-bold pointer-events-none">-{pct}% OFF</span>
                      )}
                      <button
                        onClick={() => removeOne(item)}
                        disabled={busyId === item._id}
                        aria-label={`Remove ${item.name} from wishlist`}
                        className="absolute top-1.5 right-1.5 w-10 h-10 flex items-center justify-center rounded-full bg-white/95 text-[#121417] hover:text-[#D9532F] shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="p-3 flex flex-col gap-1.5 grow">
                      <Link to={`/productDetails/${item._id}`} className="text-sm font-medium line-clamp-2 hover:text-[#D9532F]">{item.name}</Link>
                      {item.rating > 0 && (
                        <p className="text-xs flex items-center gap-1">
                          <Star size={12} className="text-[#F59E0B] fill-[#F59E0B]" /> {Number(item.rating).toFixed(1)}
                          {item.numReviews > 0 && <span className="text-[#6B7280]">({item.numReviews})</span>}
                        </p>
                      )}
                      <p className="text-base font-bold">{money(item.price)}</p>
                      <span className={`self-start px-2 py-0.5 rounded text-[11px] font-medium ${soldOut ? "bg-[#F3F4F6] text-[#6B7280]" : "bg-[#ECFDF5] text-[#047857]"}`}>
                        {soldOut ? "Sold Out" : "In Stock"}
                      </span>
                      <button
                        onClick={() => moveOne(item)}
                        disabled={soldOut || busyId === item._id}
                        className="mt-auto pt-0 min-h-10 rounded-lg bg-[#D9532F] hover:bg-[#B8431F] text-white text-sm font-medium cursor-pointer disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed"
                      >
                        Move to Bag
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState variant="bag" title="Your wishlist is empty" message="Save your favourite pieces while browsing to review them anytime.">
              <Link to="/store" className="inline-flex items-center min-h-10 px-5 rounded-xl border border-[#D1D5DB] text-sm font-medium">Explore Catalog</Link>
            </EmptyState>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
