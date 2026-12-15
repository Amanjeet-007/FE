import api from "./axios";

// Request to become a seller / upgrade account
export const requestSeller = async (formData) => {
  return api.post("/seller/request", formData);
};

// Fetch real-time analytics for seller dashboard
export const getSellerAnalytics = async () => {
  return api.get("/seller/analytics");
};

// Fetch customer orders containing seller's products
export const getSellerOrders = async () => {
  return api.get("/seller/orders");
};

// Shop map location (owner only)
export const getShopLocation = async () => {
  return api.get("/seller/location");
};

export const saveShopLocation = async ({ lat, lng, label }) => {
  return api.put("/seller/location", { lat, lng, label });
};

export default {
  getShopLocation,
  saveShopLocation,
  requestSeller,
  getSellerAnalytics,
  getSellerOrders,
};
