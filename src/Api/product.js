import api from "./axios";

export const createProduct = async (data) => {
  return api.post("/products/create", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getMyProduct = async () => {
  return api.get("/products/myproducts");
};

export const editProduct = async (id, data) => {
  return api.put(`/products/edit/${id}`, data);
};

export const deleteProduct = async (id) => {
  return api.delete(`/products/delete/${id}`);
};

export const searchProduct = async (name) => {
  try {
    const res = await api.get(`/products/search?q=${encodeURIComponent(name)}`);
    return res.data;
  } catch (err) {
    return { suggestions: [] };
  }
};

export const searchResult = async (productname, sort = "") => {
  try {
    const res = await api.get(`/products/result/${encodeURIComponent(productname)}`, {
      params: { sort },
    });
    return res.data?.products || [];
  } catch (err) {
    console.error("searchResult error:", err);
    return [];
  }
};

export const recentSearch = async () => {
  try {
    const res = await api.get("/products/recentsearch");
    return res.data;
  } catch (err) {
    return { recentSearches: [] };
  }
};

export const addProductReview = async (productId, reviewData) => {
  return api.post(`/products/${productId}/reviews`, reviewData);
};

export default {
  createProduct,
  getMyProduct,
  editProduct,
  deleteProduct,
  searchProduct,
  searchResult,
  recentSearch,
  addProductReview,
};
