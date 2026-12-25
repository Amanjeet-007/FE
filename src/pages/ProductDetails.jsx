import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { productDetails, allProducts } from "../Api/shop";
import { addToCart } from "../Api/cart";
import { toggleWishlist } from "../Api/wishlist";
import { addProductReview } from "../Api/product";
import useSession from "../hooks/useSession";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { markWishlist, refreshCart } from "../redux/features/shop";
import { toast } from "../components/ui/toast";
import { Skeleton } from "../components/ui/Skeletons";
import { sizedImage } from "../utils/image";
import ProductCard from "../components/product/ProductCard";
import {
  Star,
  Heart,
  Truck,
  Check,
  MapPin,
  ChevronRight,
  BadgeCheck,
  Minus,
  Plus,
} from "lucide-react";

// Best-effort colour names -> swatch. Unknown names fall back to a text button, so nothing is ever guessed wrong.
const COLOR_WORDS = [
  ["black", "#1f1f1f"], ["obsidian", "#1f1f1f"], ["white", "#ffffff"], ["ivory", "#fffff0"], ["cream", "#f5efe0"], ["beige", "#d9c7a7"],
  ["tan", "#c9a37a"], ["brown", "#7b4a2a"], ["chocolate", "#4a2c1a"], ["maroon", "#6d1f2c"], ["crimson", "#b3202f"], ["red", "#c62828"],
  ["orange", "#e8702a"], ["terracotta", "#d9532f"], ["mustard", "#d4a017"], ["gold", "#c9a227"], ["yellow", "#f2c230"],
  ["olive", "#6b7a3a"], ["green", "#2e7d4f"], ["teal", "#1f7a7a"], ["navy", "#1d2b53"], ["blue", "#2a5db0"], ["purple", "#6a3fa0"],
  ["pink", "#e58aa8"], ["silver", "#c0c3c8"], ["grey", "#8a8f98"], ["gray", "#8a8f98"],
];
const colorHex = (name) => COLOR_WORDS.find(([w]) => String(name).toLowerCase().includes(w))?.[1] || null;

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getSession } = useSession();
  const user = getSession();
  const dispatch = useDispatch();
  const inWishlist = useSelector((state) => state.shop.wishlistIds.includes(id));

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  // Pincode Delivery Estimator
  const [pincode, setPincode] = useState("");
  const [deliveryEstimate, setDeliveryEstimate] = useState(null);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [breakdown, setBreakdown] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        setQuantity(1);
        setShowReviewForm(false);
        setDeliveryEstimate(null);
        const res = await productDetails(id);
        const prod = res.info || res.product;
        if (isMounted && prod) {
          setProduct(prod);
          setSelectedImage(
            prod.images?.[0]?.name ||
              "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
          );
          setSelectedColor(prod.colors?.[0] || "Default");
          setSelectedSize(prod.sizes?.[0] || "Standard");
          setReviews(res.reviews || []);
          setBreakdown(res.ratingBreakdown || null);

          // Fetch related
          const all = await allProducts({ category: prod.category });
          if (isMounted) {
            setRelatedProducts(all.filter((p) => p._id !== id).slice(0, 4));
          }
        }
      } catch (err) {
        console.error("Failed to load product:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleAddToCart = async (goToCart = false) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    try {
      setAddingToCart(true);
      await addToCart(product._id, quantity);
      setCartSuccess(true);
      dispatch(refreshCart());
      if (!goToCart) toast.success("Added to bag", { action: { to: "/cart", label: "View bag" } });
      setTimeout(() => setCartSuccess(false), 2000);
      if (goToCart) {
        navigate("/cart");
      }
    } catch (err) {
      toast.error(err?.message || "Could not add to bag");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    try {
      const res = await toggleWishlist(product._id);
      dispatch(markWishlist({ id: product._id, saved: res.inWishlist }));
      toast.success(res.inWishlist ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err?.message || "Could not update wishlist");
    }
  };

  // There is no courier data yet, so this is a plain range (never a promised date).
  const checkPincode = (e) => {
    e.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setDeliveryEstimate({ error: "Enter a valid 6-digit PIN code" });
      return;
    }
    const fmt = (days) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
    };
    setDeliveryEstimate({ from: fmt(3), to: fmt(5) });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }
    try {
      setSubmittingReview(true);
      const res = await addProductReview(product._id, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      if (res.data?.success) {
        setReviews([res.data.review, ...reviews]);
        setProduct((prev) => ({
          ...prev,
          rating: res.data.averageRating,
          numReviews: res.data.numReviews,
        }));
        setShowReviewForm(false);
        toast.success("Review submitted");
        setReviewTitle("");
        setReviewComment("");
      }
    } catch (err) {
      toast.error(err?.message || "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115]">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-2 gap-10" role="status" aria-label="Loading product">
          <Skeleton className="aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-24" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115]">
        <Navbar />
        <div className="max-w-md mx-auto p-12 text-center">
          <h2 className="text-xl font-bold mb-4">Product Not Found</h2>
          <Link
            to="/store"
            className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold"
          >
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  const originalPrice = product.originalPrice || Math.round(product.price * 1.3);
  const discountPercent =
    product.discountPercent || Math.round(((originalPrice - product.price) / originalPrice) * 100);
  const stock = Number.isFinite(product.stock) ? product.stock : 0;
  const soldOut = stock < 1;
  const maxQty = Math.max(1, Math.min(stock, 10));
  const reviewTotal = breakdown ? Object.values(breakdown).reduce((a, b) => a + b, 0) : 0;
  const saved = Math.max(0, originalPrice - product.price);

  const ADD = "min-h-12 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500 dark:text-slate-400 mb-4 sm:mb-6 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <Link to="/" className="hover:text-[#D9532F]">Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to={`/store?category=${encodeURIComponent(product.category)}`} className="hover:text-[#D9532F]">{product.category}</Link>
          {product.subCategory && (<><ChevronRight size={14} aria-hidden="true" /><span>{product.subCategory}</span></>)}
          <ChevronRight size={14} aria-hidden="true" />
          <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[16rem]" aria-current="page">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-white/10">
              <motion.img
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={sizedImage(selectedImage, 900)}
                alt={product.name}
                className={`w-full h-full object-cover ${soldOut ? "grayscale opacity-70" : ""}`}
              />
              {discountPercent > 0 && !soldOut && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#D9532F] text-white text-xs font-bold">-{discountPercent}% OFF</span>
              )}
              {soldOut && <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#121417] text-white text-xs font-bold">Sold out</span>}
              <button
                onClick={handleToggleWishlist}
                aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={inWishlist}
                className={`absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm cursor-pointer ${
                  inWishlist ? "bg-[#D9532F] text-white" : "bg-white/90 dark:bg-black/60 text-slate-700 dark:text-white hover:text-[#D9532F]"
                }`}
              >
                <Heart size={18} fill={inWishlist ? "currentColor" : "none"} />
              </button>
            </div>

            {product.images?.length > 1 && (
              <div className="grid grid-cols-5 gap-2" role="list" aria-label="Product photos">
                {product.images.slice(0, 5).map((img, idx) => (
                  <button
                    key={idx}
                    role="listitem"
                    onClick={() => setSelectedImage(img.name)}
                    aria-label={`Show photo ${idx + 1}`}
                    aria-current={selectedImage === img.name}
                    className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer ${
                      selectedImage === img.name ? "border-[#D9532F]" : "border-slate-200 dark:border-white/10 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={sizedImage(img.name, 150)} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                <span className="font-semibold uppercase tracking-wide">{product.brand || "NEO"}</span>
                {product.isVerifiedMerchant && <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><BadgeCheck size={14} /> Verified Merchant</span>}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1 leading-tight">{product.name}</h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-sm">
                {product.numReviews > 0 ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-bold"><Star size={15} className="fill-amber-400 text-amber-400" /> {Number(product.rating).toFixed(1)}</span>
                    <span className="text-slate-500">({product.numReviews} {product.numReviews === 1 ? "review" : "reviews"})</span>
                  </>
                ) : (
                  <span className="text-slate-500">No reviews yet</span>
                )}
                <a href="#reviews" onClick={() => setShowReviewForm(true)} className="text-[#D9532F] underline underline-offset-2">Write a review</a>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl font-bold text-[#D9532F]">₹{product.price.toLocaleString("en-IN")}</span>
                {saved > 0 && <span className="text-slate-400 line-through">₹{originalPrice.toLocaleString("en-IN")}</span>}
                {saved > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 text-sm">
                    You save ₹{saved.toLocaleString("en-IN")} ({discountPercent}% off)
                  </span>
                )}
              </div>
              {product.description && <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">{product.description}</p>}
            </div>

            {product.colors?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Colour: <span className="text-slate-500 dark:text-slate-400">{selectedColor}</span></p>
                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
                  {product.colors.map((c) => {
                    const hex = colorHex(c);
                    const on = selectedColor === c;
                    return hex ? (
                      <button key={c} role="radio" aria-checked={on} aria-label={c} title={c} onClick={() => setSelectedColor(c)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${on ? "ring-2 ring-[#D9532F] ring-offset-2 ring-offset-[#FAF9F6] dark:ring-offset-[#0F1115]" : ""}`}>
                        <span className="w-8 h-8 rounded-full border border-black/10" style={{ background: hex }} />
                      </button>
                    ) : (
                      <button key={c} role="radio" aria-checked={on} onClick={() => setSelectedColor(c)}
                        className={`px-4 min-h-10 rounded-full border text-sm cursor-pointer ${on ? "border-[#D9532F] text-[#D9532F] bg-orange-50 dark:bg-[#D9532F]/10 font-semibold" : "border-slate-300 dark:border-white/20"}`}>{c}</button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Size: <span className="text-slate-500 dark:text-slate-400">{selectedSize}</span></p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
                  {product.sizes.map((sz) => {
                    const on = selectedSize === sz;
                    return (
                      <button key={sz} role="radio" aria-checked={on} onClick={() => setSelectedSize(sz)}
                        className={`px-4 min-h-10 rounded-full border text-sm whitespace-nowrap cursor-pointer ${on ? "border-[#D9532F] text-[#D9532F] bg-orange-50 dark:bg-[#D9532F]/10 font-semibold" : "border-slate-300 dark:border-white/20"}`}>{sz}</button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-medium mb-2">Quantity</p>
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-slate-300 dark:border-white/20 rounded-lg overflow-hidden">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={soldOut || quantity <= 1} aria-label="Decrease quantity" className="w-11 h-11 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"><Minus size={15} /></button>
                  <span className="w-10 text-center font-semibold" aria-live="polite">{soldOut ? 0 : quantity}</span>
                  <button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={soldOut || quantity >= maxQty} aria-label="Increase quantity" className="w-11 h-11 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer"><Plus size={15} /></button>
                </div>
                {soldOut ? (
                  <span className="text-sm font-semibold text-rose-600">Out of stock</span>
                ) : stock <= 5 ? (
                  <span className="text-sm font-medium text-amber-600">Only {stock} left in stock!</span>
                ) : (
                  <span className="text-sm font-medium text-emerald-600 inline-flex items-center gap-1"><Check size={14} /> In stock</span>
                )}
              </div>
            </div>

            <div className="hidden md:grid grid-cols-2 gap-3">
              <button onClick={() => handleAddToCart(false)} disabled={addingToCart || soldOut} className={`${ADD} border-2 border-[#D9532F] text-[#D9532F] hover:bg-orange-50 dark:hover:bg-[#D9532F]/10`}>
                {cartSuccess ? <><Check size={16} /> Added</> : addingToCart ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : "Add to Cart"}
              </button>
              <button onClick={() => handleAddToCart(true)} disabled={soldOut} className={`${ADD} bg-[#D9532F] hover:bg-[#B8431F] text-white`}>Buy Now</button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#181B20] p-4">
              <p className="font-semibold flex items-center gap-2"><Truck size={18} className="text-[#D9532F]" /> Delivery Estimate</p>
              <form onSubmit={checkPincode} className="flex gap-2 mt-3">
                <div className="relative grow">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => { setPincode(e.target.value.replace(/\D/g, "")); setDeliveryEstimate(null); }}
                    aria-label="PIN code"
                    placeholder="Enter 6-digit PIN code"
                    className="w-full h-11 pl-9 pr-3 text-base sm:text-sm rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/15"
                  />
                </div>
                <button type="submit" className="px-5 h-11 rounded-lg border border-[#D9532F] text-[#D9532F] text-sm font-semibold cursor-pointer">Check</button>
              </form>
              {deliveryEstimate?.error && <p role="alert" className="text-sm text-rose-500 mt-2">{deliveryEstimate.error}</p>}
              {deliveryEstimate?.from && (
                <p className="text-sm mt-2 text-slate-700 dark:text-slate-200" aria-live="polite">Usually delivered between {deliveryEstimate.from} and {deliveryEstimate.to}. Exact timing is confirmed once the shop dispatches.</p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Free delivery on orders above ₹499.</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {/* Reviews */}
          <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 id="reviews-title" className="text-xl font-bold">Customer Reviews ({product.numReviews || 0})</h2>
              <button onClick={() => setShowReviewForm(!showReviewForm)} className="px-4 min-h-10 rounded-lg border border-[#D9532F] text-[#D9532F] text-sm font-semibold cursor-pointer">Write a review</button>
            </div>

            {reviewTotal > 0 && (
              <div className="flex items-center gap-5 mb-5">
                <div className="text-center shrink-0">
                  <p className="text-5xl font-bold leading-none">{Number(product.rating).toFixed(1)}</p>
                  <div className="flex justify-center mt-2" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} className={n <= Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />)}
                  </div>
                </div>
                <ul className="grow space-y-1.5" aria-label="Rating breakdown">
                  {[5, 4, 3, 2, 1].map((n) => {
                    const pct = Math.round(((breakdown[n] || 0) / reviewTotal) * 100);
                    return (
                      <li key={n} className="flex items-center gap-2 text-sm">
                        <span className="w-8 shrink-0 text-slate-500">{n} ★</span>
                        <span className="h-2 grow rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden"><span className="block h-full bg-[#D9532F]" style={{ width: `${pct}%` }} /></span>
                        <span className="w-9 text-right text-slate-500">{pct}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {showReviewForm && (
              <form onSubmit={handleReviewSubmit} className="mb-5 p-4 rounded-xl bg-white dark:bg-[#181B20] border border-slate-200 dark:border-white/10 space-y-3">
                <div role="radiogroup" aria-label="Rating" className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button type="button" key={star} role="radio" aria-checked={star === reviewRating} aria-label={`${star} star${star > 1 ? "s" : ""}`} onClick={() => setReviewRating(star)} className="w-10 h-10 flex items-center justify-center cursor-pointer">
                      <Star size={22} className={star <= reviewRating ? "text-amber-400 fill-amber-400" : "text-slate-300"} />
                    </button>
                  ))}
                </div>
                <input type="text" value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} aria-label="Review title" placeholder="Title, e.g. Great finish and fast delivery" className="w-full h-11 px-3 text-base sm:text-sm rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/15" required />
                <textarea rows={3} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} aria-label="Your review" placeholder="What did you like or dislike?" className="w-full px-3 py-2 text-base sm:text-sm rounded-lg bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/15" required />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 min-h-10 rounded-lg border border-slate-200 dark:border-white/15 text-sm cursor-pointer">Cancel</button>
                  <button type="submit" disabled={submittingReview} className="px-5 min-h-10 rounded-lg bg-[#D9532F] text-white text-sm font-semibold cursor-pointer disabled:opacity-50">{submittingReview ? "Posting..." : "Submit review"}</button>
                </div>
              </form>
            )}

            {reviews.length > 0 ? (
              <ul className="space-y-3">
                {reviews.map((rev, i) => (
                  <li key={rev._id || i} className="p-4 rounded-xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{rev.userName}</span>
                      <span className="flex" aria-label={`${rev.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} className={n <= (rev.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-300"} />)}
                      </span>
                    </div>
                    {rev.title && <p className="text-sm font-semibold mt-1">{rev.title}</p>}
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-white/15">No reviews yet. Be the first to share your experience.</p>
            )}
          </section>

          {/* Related */}
          {relatedProducts.length > 0 && (
            <section aria-labelledby="related-title">
              <h2 id="related-title" className="text-xl font-bold mb-4">You May Also Like</h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {relatedProducts.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Phone: the main actions stay reachable above the bottom menu while scrolling */}
      <div className="md:hidden fixed inset-x-0 bottom-bar-offset z-30 bg-white/95 dark:bg-[#0F1115]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 px-3 py-2 flex items-center gap-2">
        <button onClick={() => handleAddToCart(false)} disabled={addingToCart || soldOut} className="grow min-h-12 rounded-xl font-bold text-sm border-2 border-[#D9532F] text-[#D9532F] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer">
          {cartSuccess ? <><Check size={15} /> Added</> : "Add to Cart"}
        </button>
        <button onClick={() => handleAddToCart(true)} disabled={soldOut} className="grow min-h-12 rounded-xl font-bold text-sm text-white bg-[#D9532F] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer">
          {soldOut ? "Sold out" : "Buy Now"}
        </button>
      </div>
      <div className="h-16 md:hidden" aria-hidden="true" />

      <Footer />
    </div>
  );
}
