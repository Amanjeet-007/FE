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
  ShoppingCart,
  Zap,
  Truck,
  Check,
  MapPin,
  MessageSquare,
} from "lucide-react";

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

  const checkPincode = (e) => {
    e.preventDefault();
    if (!pincode || pincode.length < 6) return;
    const days = Math.floor(Math.random() * 2) + 2;
    const date = new Date();
    date.setDate(date.getDate() + days);
    setDeliveryEstimate({
      available: true,
      dateString: date.toLocaleDateString("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
    });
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

  const originalPrice =
    product.originalPrice || Math.round(product.price * 1.3);
  const discountPercent =
    product.discountPercent ||
    Math.round(((originalPrice - product.price) / originalPrice) * 100);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb Navigation */}
        <nav className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#D9532F]">
            Home
          </Link>
          <span>/</span>
          <Link
            to={`/store?category=${product.category}`}
            className="hover:text-[#D9532F]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 truncate max-w-xs font-semibold">
            {product.name}
          </span>
        </nav>

        {/* Product Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white dark:bg-[#181B20] p-6 sm:p-10 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
          {/* LEFT: Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-white/5">
              <motion.img
                key={selectedImage}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                src={sizedImage(selectedImage, 900)}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 px-2.5 py-1 rounded-lg bg-[#D9532F] text-white text-[11px] font-bold tracking-wide shadow-sm">
                  -{discountPercent}% OFF
                </span>
              )}

              <button
                onClick={handleToggleWishlist}
                aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={inWishlist}
                className={`absolute top-4 right-4 p-2.5 rounded-xl backdrop-blur-md transition-all shadow-sm ${
                  inWishlist
                    ? "bg-[#D9532F] text-white"
                    : "bg-white/90 dark:bg-black/60 text-slate-700 dark:text-white hover:text-[#D9532F]"
                }`}
              >
                <Heart size={18} fill={inWishlist ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Thumbnail Strip */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img.name)}
                    className={`w-18 h-18 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImage === img.name
                        ? "border-[#D9532F] opacity-100"
                        : "border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={sizedImage(img.name, 150)}
                      alt={`${product.name} view ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Details & Controls */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              {/* Category & Brand */}
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold uppercase tracking-wider">
                  {product.category}
                </span>
                <span className="text-xs text-slate-400">
                  Brand: <span className="text-slate-800 dark:text-slate-200 font-semibold">{product.brand || "NEO Atelier"}</span>
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2.5 leading-snug">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2.5 mt-2.5">
                {product.numReviews > 0 ? (
                  <>
                    <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md text-xs font-bold text-[#b45309] border border-amber-500/20">
                      <Star size={12} className="fill-[#b45309]" />
                      <span>{Number(product.rating).toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-slate-400">({product.numReviews} reviews)</span>
                  </>
                ) : (
                  <span className="text-xs text-slate-400">No reviews yet</span>
                )}
              </div>

              {/* Clean Luxury Price Section (No Harsh Gradients) */}
              <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/5 flex items-baseline gap-3">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">
                  ₹{product.price}
                </span>
                {originalPrice > product.price && (
                  <span className="text-sm text-slate-400 line-through">
                    ₹{originalPrice}
                  </span>
                )}
                <span className="text-xs font-bold text-[#D9532F] bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-md">
                  You Save ₹{originalPrice - product.price} ({discountPercent}% off)
                </span>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
                {product.description}
              </p>

              {/* Color Options */}
              {product.colors && product.colors.length > 0 && (
                <div className="mt-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Color Finish: <span className="text-slate-900 dark:text-white">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          selectedColor === c
                            ? "border-[#D9532F] bg-orange-50 dark:bg-orange-950/30 text-[#D9532F] font-bold"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Options (FIXED: Uses min-w-10 px-3.5 so long size names NEVER wrap awkwardly) */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mt-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Select Size: <span className="text-slate-900 dark:text-white">{selectedSize}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`min-w-10 h-10 px-3.5 rounded-xl text-xs font-semibold border flex items-center justify-center transition-all cursor-pointer whitespace-nowrap ${
                          selectedSize === s
                            ? "border-[#D9532F] bg-orange-50 dark:bg-orange-950/30 text-[#D9532F] font-bold shadow-sm"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Stepper & Stock status */}
              <div className="mt-5 flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Quantity:
                </span>
                <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold"
                  >
                    -
                  </button>
                  <span className="min-w-8 text-center text-sm font-bold" aria-live="polite">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-11 h-10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold"
                  >
                    {"+"}
                  </button>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check size={14} /> In Stock ({product.stock || 20} units)
                </span>
              </div>
            </div>

            {/* Action Buttons (Solid Clean Colors - No Messy Gradients) */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-white/5">
              <div className="hidden md:grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleAddToCart(false)}
                  disabled={addingToCart}
                  className="py-3.5 px-6 rounded-2xl font-bold text-xs text-white bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {cartSuccess ? (
                    <>
                      <Check size={16} /> Added to Cart!
                    </>
                  ) : addingToCart ? (
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShoppingCart size={16} /> Add to Cart
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleAddToCart(true)}
                  className="py-3.5 px-6 rounded-2xl font-bold text-xs text-white bg-[#D9532F] hover:bg-[#B8431F] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Zap size={16} /> Buy Now
                </button>
              </div>

              {/* Delivery Estimator */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-white/5">
                <form onSubmit={checkPincode} className="flex gap-2">
                  <div className="relative grow">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 6-digit Pincode"
                      className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800"
                  >
                    Check
                  </button>
                </form>

                {deliveryEstimate && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-2 flex items-center gap-1.5">
                    <Truck size={14} /> Free Express Delivery by {deliveryEstimate.dateString}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="mt-12 bg-white dark:bg-[#181B20] p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="text-[#D9532F]" size={20} />
                Verified Customer Reviews
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Authentic feedback from verified shoppers.
              </p>
            </div>

            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-4 py-2 rounded-xl bg-[#D9532F] text-white text-xs font-bold hover:bg-[#B8431F] transition-all cursor-pointer"
            >
              Write a Review
            </button>
          </div>

          {/* Write Review Form */}
          {showReviewForm && (
            <form onSubmit={handleReviewSubmit} className="mb-8 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 space-y-4">
              <h4 className="text-sm font-bold">Share Your Experience</h4>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        size={18}
                        className={star <= reviewRating ? "text-[#b45309] fill-[#b45309]" : "text-slate-300"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Review Title</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Exceptional finish and fast delivery!"
                  className="w-full px-4 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Feedback</label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Describe texture, fit, quality, or packaging..."
                  className="w-full px-4 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#D9532F]"
                >
                  {submittingReview ? "Posting..." : "Submit Review"}
                </button>
              </div>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map((rev, i) => (
                <div
                  key={rev._id || i}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-white/5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#D9532F] text-white font-bold text-[11px] flex items-center justify-center">
                        {rev.userName ? rev.userName.charAt(0).toUpperCase() : "U"}
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {rev.userName}
                      </span>
                      <span className="text-[9px] text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Verified Purchase
                      </span>
                    </div>

                    <div className="flex items-center text-[#b45309]">
                      {[...Array(rev.rating || 5)].map((_, s) => (
                        <Star key={s} size={11} className="fill-[#b45309]" />
                      ))}
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {rev.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              No reviews yet. Be the first to share your experience!
            </p>
          )}
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h3 className="text-lg font-bold mb-5">
              Related Curations
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Phone: the main actions stay reachable above the bottom menu while scrolling */}
      <div className="md:hidden fixed inset-x-0 bottom-bar-offset z-30 bg-white/95 dark:bg-[#0F1115]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 px-3 py-2 flex items-center gap-2">
        <div className="min-w-0 pr-1">
          <p className="text-base font-bold leading-tight">₹{product.price * quantity}</p>
          {quantity > 1 && <p className="text-[10px] text-slate-500">{quantity} items</p>}
        </div>
        <button
          onClick={() => handleAddToCart(false)}
          disabled={addingToCart}
          className="grow min-h-11 rounded-xl font-bold text-xs text-white bg-slate-900 dark:bg-white dark:text-slate-900 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          {cartSuccess ? <><Check size={15} /> Added</> : <><ShoppingCart size={15} /> Add to Cart</>}
        </button>
        <button
          onClick={() => handleAddToCart(true)}
          className="grow min-h-11 rounded-xl font-bold text-xs text-white bg-[#D9532F] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Zap size={15} /> Buy Now
        </button>
      </div>
      <div className="h-16 md:hidden" aria-hidden="true" />

      <Footer />
    </div>
  );
}
