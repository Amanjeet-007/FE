/* eslint-disable react/prop-types */
import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import { ProductGridSkeleton } from "../ui/Skeletons";

// Shared grid: cards fade in as they mount; skeletons are appended while loading.
export default function ProductGrid({ products, loading = false, skeletonCount = 8, onWishlistChange, showDistance = false }) {
  return (
    <div data-slot="store-grid" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6" aria-busy={loading}>
      {products.map((product, index) => (
        <motion.div
          key={product._id}
          className="flex"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: (index % 8) * 0.04 }}
        >
          <ProductCard product={product} onWishlistChange={onWishlistChange} showDistance={showDistance} />
        </motion.div>
      ))}
      {loading && <ProductGridSkeleton count={skeletonCount} />}
    </div>
  );
}
