import api from "./axios";

export async function addToCart(id, quantity = 1) {
  try {
    const res = await api.post("/cart/add", {
      id,
      quantity: Number(quantity),
    });
    return res.data;
  } catch (err) {
    console.error("addToCart error:", err);
    throw err;
  }
}

export async function getCart() {
  try {
    const res = await api.get("/cart");
    return res.data?.data || { items: [], totalItems: 0, totalPrice: 0 };
  } catch (err) {
    console.error("getCart error:", err);
    return { items: [], totalItems: 0, totalPrice: 0 };
  }
}

export async function updateCartQty(id, quantity) {
  try {
    const res = await api.put("/cart/update", {
      id,
      quantity: Number(quantity),
    });
    return res.data?.data || res.data;
  } catch (err) {
    console.error("updateCartQty error:", err);
    throw err;
  }
}

export async function deleteProductFromCart(id) {
  try {
    const res = await api.delete(`/cart/remove/${id}`);
    return res.data;
  } catch (err) {
    console.error("deleteProductFromCart error:", err);
    throw err;
  }
}

export async function clearCart() {
  try {
    const res = await api.delete("/cart/clear");
    return res.data;
  } catch (err) {
    console.error("clearCart error:", err);
    throw err;
  }
}

export default {
  addToCart,
  getCart,
  updateCartQty,
  deleteProductFromCart,
  clearCart,
};