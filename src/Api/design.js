import api from "./axios";

// ---- Seller: own store design + change requests ----
export const getMyDesign = async () => (await api.get("/seller/design")).data;
export const resetMyDesign = async () => (await api.post("/seller/design/reset")).data;
export const createDesignRequest = async (message, cssSource) =>
  (await api.post("/seller/design/requests", { message, cssSource: cssSource || undefined })).data.request;
export const getDesignRequest = async (id) => (await api.get(`/seller/design/requests/${id}`)).data.request;
export const sendDesignMessage = async (id, text, cssSource) =>
  (await api.post(`/seller/design/requests/${id}/messages`, { text, cssSource: cssSource || undefined })).data.request;
export const approveDesign = async (id) => (await api.post(`/seller/design/requests/${id}/approve`)).data.request;
export const requestDesignChanges = async (id, text) => (await api.post(`/seller/design/requests/${id}/changes`, { text })).data.request;
export const cancelDesignRequest = async (id) => (await api.post(`/seller/design/requests/${id}/cancel`)).data.request;

// ---- Preview of a proposal on the real store (owner or admin) ----
export const getPreviewDesign = async (slug, requestId, signal) =>
  (await api.get(`/store/${encodeURIComponent(slug)}/preview/${requestId}`, { signal })).data;

// ---- Admin ----
export const adminStats = async () => (await api.get("/admin/stats")).data;
export const adminSellers = async (params) => (await api.get("/admin/sellers", { params })).data;
export const adminSetSellerStatus = async (id, status, note) => (await api.put(`/admin/sellers/${id}/status`, { status, note })).data.seller;
export const adminSetPlan = async (body) => (await api.put("/admin/seller-plan", body)).data;
export const adminDesignRequests = async (params) => (await api.get("/admin/design-requests", { params })).data;
export const adminDesignRequest = async (id) => (await api.get(`/admin/design-requests/${id}`)).data;
export const adminReply = async (id, text) => (await api.post(`/admin/design-requests/${id}/messages`, { text })).data.request;
export const adminSaveProposal = async (id, body) => (await api.put(`/admin/design-requests/${id}/proposal`, body)).data.request;
export const adminPublish = async (id) => (await api.post(`/admin/design-requests/${id}/publish`)).data;
export const adminRejectRequest = async (id, text) => (await api.post(`/admin/design-requests/${id}/reject`, { text })).data.request;
