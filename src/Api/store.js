import api from "./axios";

// ---- Public storefront (no login) ----
export const getPublicStore = async (slug, signal) => {
  const res = await api.get(`/store/${encodeURIComponent(slug)}`, { signal });
  return res.data?.store;
};

export const fetchStoreProductPage = async ({ slug, params, signal }) => {
  const res = await api.get(`/store/${encodeURIComponent(slug)}/products`, { params, signal });
  const products = res.data?.products || [];
  return { products, total: res.data?.total ?? products.length, totalPages: res.data?.totalPages ?? 1 };
};

// ---- Seller's own store settings ----
export const getMyStore = async () => (await api.get("/seller/store")).data?.store;

export const updateMyStore = async (changes) => (await api.put("/seller/store", changes)).data?.store;

export const uploadStoreLogo = async (file) => {
  const form = new FormData();
  form.append("logo", file);
  return (await api.post("/seller/store/logo", form, { headers: { "Content-Type": "multipart/form-data" } })).data?.store;
};

export const removeStoreLogo = async () => (await api.delete("/seller/store/logo")).data?.store;

export default { getPublicStore, fetchStoreProductPage, getMyStore, updateMyStore, uploadStoreLogo, removeStoreLogo };
