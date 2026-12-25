/* eslint-disable react/prop-types */
import { memo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ShoppingBag, Star, Heart, Check, MapPin } from "lucide-react";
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

  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const ctaLabel = soldOut ? "Sold Out" : cartSuccess ? "Added to Bag" : "Add to Bag";

  return (
    <article data-slot="product-card" className="group relative flex flex-col w-full bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div data-slot="product-image" className={`relative aspect-square w-full overflow-hidden ${imageLoaded ? "bg-[#F3F4F6] dark:bg-slate-800" : "skeleton"}`}>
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
            className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${soldOut ? "grayscale opacity-70" : ""} ${imageLoaded ? "" : "opacity-0"}`}
          />
        </Link>

        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 pointer-events-none">
          {soldOut ? (
            <span className="px-2 py-1 rounded-md bg-[#E5E7EB] text-[#6B7280] text-[10px] font-bold">Sold Out</span>
          ) : (
            discountPercent > 0 && (
              <span className="px-2 py-1 rounded-md bg-[#D9532F] text-white text-[10px] font-bold">-{discountPercent}% OFF</span>
            )
          )}
          {product.isFeatured && !soldOut && (
            <span className="px-2 py-1 rounded-md bg-[#121417] text-white text-[10px] font-bold uppercase">Featured</span>
          )}
        </div>

        <motion.button
          data-slot="add-to-bag"
          whileTap={{ scale: 0.85 }}
          onClick={handleToggleWishlist}
          disabled={savingWishlist}
          aria-pressed={inWishlist}
          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-2 right-2 w-10 h-10 flex items-center justify-center rounded-full shadow-sm cursor-pointer ${
            inWishlist ? "bg-[#D9532F] text-white" : "bg-white text-[#121417] hover:text-[#D9532F]"
          }`}
        >
          <Heart size={16} fill={inWishlist ? "currentColor" : "none"} />
        </motion.button>

        {(product.rating > 0 || distanceLabel) && (
          <div className="absolute bottom-2 left-2 right-2 flex flex-col items-start gap-1 pointer-events-none">
            {product.rating > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-white/95 text-[#121417] text-[11px] font-semibold flex items-center gap-1 shadow-sm">
                <Star size={11} className="text-[#F59E0B] fill-[#F59E0B]" />
                {Number(product.rating).toFixed(1)}
                {product.numReviews > 0 && <span className="font-normal text-[#6B7280]">({product.numReviews})</span>}
              </span>
            )}
            {distanceLabel && (
              <span
                className="max-w-full px-2 py-0.5 rounded-full bg-white/95 text-[#121417] text-[11px] font-medium flex items-center gap-1 shadow-sm"
                title={product.shop?.name ? `${product.shop.name}, about ${distanceLabel} away (straight line)` : undefined}
              >
                <MapPin size={11} className="shrink-0 text-[#0284C7]" />
                <span className="truncate">
                  ~{distanceLabel} away{product.shop?.name ? ` • ${product.shop.name}` : ""}
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col grow gap-2">
        <span className="type-micro uppercase text-[#6B7280] dark:text-slate-400 truncate">{product.category || "General"}</span>
        <Link to={`/productDetails/${product._id}`}>
          <h3 data-slot="product-name" className="type-h3 text-[#121417] dark:text-white line-clamp-2 hover:text-[#D9532F] transition-colors">{product.name}</h3>
        </Link>

        <p data-slot="product-price" className="flex flex-wrap items-baseline gap-x-1.5 mt-auto">
          <span className="text-base font-bold text-[#121417] dark:text-white">{money(product.price)}</span>
          {originalPrice > product.price && (
            <>
              <span className="text-[#6B7280]" aria-hidden="true">/</span>
              <span className="text-xs text-[#6B7280] line-through">{money(originalPrice)}</span>
            </>
          )}
        </p>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToCart}
          disabled={loadingCart || soldOut}
          aria-label={`${ctaLabel}: ${product.name}`}
          className={`w-full min-h-10 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed ${
            soldOut
              ? "bg-[#F3F4F6] dark:bg-slate-800 border-[#E5E7EB] dark:border-white/10 text-[#9CA3AF]"
              : cartSuccess
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-[#10B981] text-[#047857] dark:text-emerald-400"
                : "bg-white dark:bg-transparent border-[#D1D5DB] dark:border-white/20 text-[#121417] dark:text-white hover:border-[#D9532F] hover:text-[#D9532F] hover:shadow-[0_0_0_3px_rgba(217,83,47,0.12)]"
          }`}
        >
          {loadingCart ? (
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : cartSuccess ? (
            <Check size={16} />
          ) : (
            !soldOut && <ShoppingBag size={16} />
          )}
          {ctaLabel}
        </motion.button>
      </div>
    </article>
  );
}

export default memo(ProductCard);
