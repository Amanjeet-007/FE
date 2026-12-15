import api from "./axios";

// Place a new order
export const placeOrder = async (orderData) => {
  return api.post("/orders", orderData);
};

// Get current user's order history
export const getMyOrders = async () => {
  try {
    const res = await api.get("/orders");
    return res.data?.orders || [];
  } catch (err) {
    console.error("getMyOrders error:", err);
    return [];
  }
};

// Get single order by orderId or Mongo ID
export const getOrderById = async (id) => {
  return api.get(`/orders/${id}`);
};

// Map data for tracking (store + delivery spot). Owner only.
export const getOrderTracking = async (id) => {
  return api.get(`/orders/${id}/tracking`);
};

// Cancel an existing order
export const cancelOrder = async (id) => {
  return api.put(`/orders/${id}/cancel`);
};

// Simulate moving to the next delivery milestone
export const simulateNextStep = async (id) => {
  return api.post(`/orders/${id}/simulate`);
};

// Update order status (for seller or admin)
export const updateOrderStatus = async (id, status, note = "") => {
  return api.put(`/orders/${id}/status`, { status, note });
};

export default {
  getOrderTracking,
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  simulateNextStep,
  updateOrderStatus,
};
