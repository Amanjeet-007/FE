import api from "./axios";

// One page of products. Throws on failure so the UI can show an error state.
export const fetchProductPage = async ({ search, params, signal }) => {
  const url = search ? `/products/result/${encodeURIComponent(search)}` : "/products";
  const res = await api.get(url, { params, signal });
  const products = res.data?.products || [];
  return {
    products,
    total: res.data?.total ?? products.length,
    totalPages: res.data?.totalPages ?? 1,
  };
};

export const allProducts = async (params = {}) => {
  try {
    const res = await api.get("/products", { params });
    // Handle both direct array or paginated { success, products } response
    if (Array.isArray(res.data)) {
      return res.data;
    }
    return res.data?.products || [];
  } catch (error) {
    console.error("allProducts fetch failed:", error);
    return [];
  }
};

export const productDetails = async (id) => {
  try {
    const res = await api.get(`/products/details/${id}`);
    return res.data;
  } catch (error) {
    console.error("productDetails fetch failed:", error);
    throw error;
  }
};

export default { fetchProductPage, allProducts, productDetails };
