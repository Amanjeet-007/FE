/* eslint-disable react/prop-types */
import { memo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ShoppingCart, Star, Heart, Check, MapPin } from "lucide-react";
import { addToCart } from "../../Api/cart";
import { toggleWishlist } from "../../Api/wishlist";
import useSession from "../../hooks/useSession";
import { markWishlist, refreshCart } from "../../redux/features/shop";
import { toast } from "../ui/toast";
import { sizedImage } from "../../utils/image";
import { formatDistance } from "../../utils/geo";

const FALLBACK = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";

// showDistance is opt-in: only the search results page turns it on.
function ProductCard({ product, onWishlistChange = null, showDistance = false }) {
  const [loadingCart, setLoadingCart] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);

  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const inWishlist = useSelector((state) => state.shop.wishlistIds.includes(product._id));

  const imageUrl = product.images?.[0]?.name || FALLBACK;
  const originalPrice = product.originalPrice || Math.round((product.price || 0) * 1.3);
  const discountPercent =
    product.discountPercent || Math.round(((originalPrice - product.price) / originalPrice) * 100);
  const soldOut = product.stock <= 0;
  const distanceLabel = showDistance ? formatDistance(product.distanceKm) : "";

  const handleToggleWishlist = async () => {
    if (!userId) {
      navigate("/auth");
      return;
    }
    const saved = !inWishlist;
    // Optimistic update: flip the heart now, roll back if the request fails.
    dispatch(markWishlist({ id: product._id, saved }));
    setSavingWishlist(true);
    try {
      const res = await toggleWishlist(product._id);
      dispatch(markWishlist({ id: product._id, saved: res.inWishlist }));
      toast.success(res.inWishlist ? "Saved to wishlist" : "Removed from wishlist");
      onWishlistChange?.(product._id, res.inWishlist);
    } catch (err) {
      dispatch(markWishlist({ id: product._id, saved: !saved }));
      toast.error(err?.message || "Could not update wishlist");
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleAddToCart = async () => {
    if (!userId) {
      navigate("/auth");
      return;
    }
    try {
      setLoadingCart(true);
      await addToCart(product._id, 1);
      setCartSuccess(true);
      dispatch(refreshCart());
      toast.success("Added to bag", { action: { to: "/cart", label: "View bag" } });
      setTimeout(() => setCartSuccess(false), 1800);
    } catch (err) {
      toast.error(err?.message || "Could not add to bag");
    } finally {
      setLoadingCart(false);
    }
  };

  return (
    <article className="group relative flex flex-col w-full bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10 rounded-3xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`relative aspect-square w-full overflow-hidden ${imageLoaded ? "bg-slate-100 dark:bg-slate-800" : "skeleton"}`}>
        <Link to={`/productDetails/${product._id}`} className="block w-full h-full" tabIndex={-1} aria-hidden="true">
          <img
            src={sizedImage(imageUrl, 500)}
            alt=""
            width="500"
            height="500"
            loading="lazy"
            decoding="async"
            onLoad={() => setImageLoaded(true)}
            onError={(e) => {
              if (e.currentTarget.src !== FALLBACK) e.currentTarget.src = FALLBACK;
              setImageLoaded(true);
            }}
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col items-start gap-1 pointer-events-none">
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-lg bg-[#991b1b] text-white text-[10px] font-bold">-{discountPercent}% OFF</span>
          )}
          {product.isFeatured && (
            <span className="px-2 py-0.5 rounded-lg bg-[#0f172a] text-white text-[9px] font-bold uppercase">Featured</span>
          )}
        </div>

        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={handleToggleWishlist}
          disabled={savingWishlist}
          aria-pressed={inWishlist}
          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-10 h-10 flex items-center justify-center rounded-xl backdrop-blur-md shadow-sm cursor-pointer ${
            inWishlist
              ? "bg-[#991b1b] text-white"
              : "bg-white/90 dark:bg-[#0b0f19]/80 text-slate-700 dark:text-slate-200 hover:text-[#991b1b]"
          }`}
        >
          <Heart size={15} fill={inWishlist ? "currentColor" : "none"} />
        </motion.button>

        {product.rating > 0 && (
          <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 pointer-events-none">
            <Star size={11} className="text-[#b45309] fill-[#b45309]" />
            <span>{Number(product.rating).toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col grow justify-between">
        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 truncate">
              {product.category || "General"}
            </span>
            <span className={`text-[10px] font-semibold whitespace-nowrap ${soldOut ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400"}`}>
              {soldOut ? "Out of Stock" : "In Stock"}
            </span>
          </div>
          <Link to={`/productDetails/${product._id}`}>
            <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-2 sm:line-clamp-1 hover:text-[#991b1b] transition-colors">
              {product.name}
            </h3>
          </Link>
          {distanceLabel && (
            <p
              className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400 min-w-0"
              title={product.shop?.name ? `${product.shop.name}, about ${distanceLabel} away (straight line)` : undefined}
            >
              <MapPin size={12} className="shrink-0" />
              <span className="truncate">
                ~{distanceLabel} away{product.shop?.name ? ` · ${product.shop.name}` : ""}
              </span>
            </p>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-base font-black text-slate-900 dark:text-white">₹{product.price}</span>
            {originalPrice > product.price && (
              <span className="text-[11px] text-slate-400 line-through">₹{originalPrice}</span>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleAddToCart}
            disabled={loadingCart || soldOut}
            aria-label={`Add ${product.name} to bag`}
            className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
              cartSuccess
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-[#991b1b] dark:hover:bg-[#991b1b] dark:hover:text-white"
            }`}
          >
            {cartSuccess ? (
              <Check size={15} />
            ) : loadingCart ? (
              <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShoppingCart size={15} />
            )}
          </motion.button>
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
