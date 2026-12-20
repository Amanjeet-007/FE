import api from "./axios";

// Validate promo coupon code
export const validateCoupon = async (code, subtotal) => {
  return api.post("/coupons/validate", { code, subtotal });
};

// List available platform coupons
export const getAvailableCoupons = async () => {
  return api.get("/coupons/list");
};

export default {
  validateCoupon,
  getAvailableCoupons,
};
