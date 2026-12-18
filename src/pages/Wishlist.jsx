import { useState, useEffect, useCallback } from "react";
import { Heart, ShoppingBag, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ProductGrid from "../components/product/ProductGrid";
import EmptyState from "../components/ui/EmptyState";
import { toast } from "../components/ui/toast";
import { useDispatch } from "react-redux";
import { refreshCart, setWishlist } from "../redux/features/shop";
import { getWishlist, removeFromWishlist } from "../Api/wishlist";
import { addToCart } from "../Api/cart";
import useSession from "../hooks/useSession";
import { Link, useNavigate } from "react-router-dom";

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

  const handleWishlistChange = (productId, inWishlist) => {
    if (!inWishlist) {
      setWishlistItems((prev) => prev.filter((p) => (p._id || p) !== productId));
    }
  };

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <Heart className="text-[#991b1b] fill-[#991b1b]" /> Saved Wishlist
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {wishlistItems.length} curated items bookmarked
            </p>
          </div>

          <div className="flex items-center gap-3">
            {wishlistItems.length > 0 && (
              <button
                onClick={handleMoveAllToCart}
                disabled={movingAll}
                className="px-5 py-2.5 rounded-xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag size={14} />
                {movingAll ? "Moving to Bag..." : "Move All to Bag"}
              </button>
            )}

            <Link
              to="/store"
              className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#991b1b]"
            >
              <ArrowLeft size={14} /> Back to Catalog
            </Link>
          </div>
        </div>

        {loading || wishlistItems.length > 0 ? (
          <ProductGrid
            products={wishlistItems}
            loading={loading}
            skeletonCount={4}
            onWishlistChange={handleWishlistChange}
          />
        ) : (
          <EmptyState icon={Heart} title="Your wishlist is empty" message="Save your favourite pieces while browsing to review them anytime.">
            <Link to="/store" className="px-6 py-2.5 rounded-xl bg-[#991b1b] text-white font-bold text-xs hover:bg-[#7f1d1d]">
              Explore Catalog
            </Link>
          </EmptyState>
        )}
      </main>

      <Footer />
    </div>
  );
}
