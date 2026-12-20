import api from "./axios";

// Fetch user's wishlist
export const getWishlist = async () => {
  try {
    const res = await api.get("/wishlist");
    return res.data?.wishlist || (Array.isArray(res.data) ? res.data : []);
  } catch (err) {
    console.error("getWishlist error:", err);
    return [];
  }
};

// Add product to wishlist
export const addToWishlist = async (productId) => {
  return api.post("/wishlist/add", { productId });
};

// Remove product from wishlist
export const removeFromWishlist = async (productId) => {
  return api.delete(`/wishlist/remove/${productId}`);
};

// 1-Click Toggle wishlist
export const toggleWishlist = async (productId) => {
  try {
    const res = await api.post(`/wishlist/toggle/${productId}`);
    return res.data;
  } catch (err) {
    console.error("toggleWishlist error:", err);
    throw err;
  }
};

export default {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
};
