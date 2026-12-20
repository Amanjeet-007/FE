/* eslint-disable react/prop-types */
import { useEffect, useState, useCallback } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getMyProduct, createProduct, editProduct, deleteProduct } from "../Api/product";
import { getSellerAnalytics, getSellerOrders, getShopLocation } from "../Api/seller";
import ShopLocationEditor from "../components/map/ShopLocationEditor";
import StoreSettings from "../components/store/StoreSettings";
import StoreLinkCard from "../components/store/StoreLinkCard";
import { updateOrderStatus } from "../Api/order";
import useSession from "../hooks/useSession";
import { useNavigate, Link } from "react-router-dom";
import {
  Store,
  Plus,
  Package,
  TrendingUp,
  Trash2,
  Edit,
  Eye,
  Truck,
  Clock,
  X,
  Database,
  MapPin,
} from "lucide-react";

export default function Deskboard() {
  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id;
  const isDemo = Boolean(user?.isDemo || user?.email === "seller@test.com");
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  // null = unknown yet, true/false once the server answered
  const [hasShopLocation, setHasShopLocation] = useState(null);

  // Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    discountPercent: "20",
    category: "Men",
    brand: "NEO Atelier",
    stock: "20",
    isFeatured: false,
    imageUrl: "",
    colors: "Crimson Red, Burnt Gold, Obsidian",
    sizes: "S, M, L, XL",
    features: "Handcrafted, 7-Day Return",
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const loadSellerData = useCallback(async () => {
    try {
      setLoading(true);
      const [analyticsRes, productsRes, ordersRes, locationRes] = await Promise.all([
        getSellerAnalytics().catch(() => ({ data: { stats: [] } })),
        getMyProduct().catch(() => ({ data: { products: [] } })),
        getSellerOrders().catch(() => ({ data: { orders: [] } })),
        getShopLocation().catch(() => null),
      ]);

      setAnalytics(analyticsRes.data || null);
      setProducts(productsRes.data?.products || []);
      setSellerOrders(ordersRes.data?.orders || []);
      if (locationRes) setHasShopLocation(Boolean(locationRes.data?.location?.hasLocation));
    } catch (err) {
      console.error("Seller load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Stable dependency on userId to prevent infinite re-render loops
  useEffect(() => {
    if (!userId) {
      navigate("/auth");
      return;
    }
    loadSellerData();
  }, [userId, loadSellerData, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageFileChange = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      originalPrice: "",
      discountPercent: "20",
      category: "Men",
      brand: "NEO Atelier",
      stock: "20",
      isFeatured: false,
      imageUrl: "",
      colors: "Crimson Red, Burnt Gold",
      sizes: "S, M, L, XL",
      features: "Premium Quality, 7-Day Return",
    });
    setImageFiles([]);
    setImagePreviews([]);
    setShowProductModal(true);
  };

  const openEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name || "",
      description: prod.description || "",
      price: prod.price || "",
      originalPrice: prod.originalPrice || "",
      discountPercent: prod.discountPercent || "20",
      category: prod.category || "Men",
      brand: prod.brand || "NEO Atelier",
      stock: prod.stock || "20",
      isFeatured: prod.isFeatured || false,
      imageUrl: prod.images?.[0]?.name || "",
      colors: Array.isArray(prod.colors) ? prod.colors.join(", ") : "Crimson, Gold",
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(", ") : "S, M, L",
      features: Array.isArray(prod.features) ? prod.features.join(", ") : "",
    });
    setImageFiles([]);
    setImagePreviews([]);
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setModalLoading(true);

    try {
      if (editingProduct) {
        await editProduct(editingProduct._id, {
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          originalPrice: Number(formData.originalPrice) || Math.round(Number(formData.price) * 1.3),
          discountPercent: Number(formData.discountPercent) || 20,
          category: formData.category,
          brand: formData.brand,
          stock: Number(formData.stock),
          isFeatured: formData.isFeatured,
          colors: formData.colors.split(",").map((s) => s.trim()),
          sizes: formData.sizes.split(",").map((s) => s.trim()),
          features: formData.features.split(",").map((s) => s.trim()),
        });
      } else {
        const submitData = new FormData();
        submitData.append("user.id", userId)
        submitData.append("name", formData.name);
        submitData.append("description", formData.description);
        submitData.append("price", formData.price);
        submitData.append("originalPrice", formData.originalPrice || Math.round(Number(formData.price) * 1.3));
        submitData.append("discountPercent", formData.discountPercent || 20);
        submitData.append("category", formData.category);
        submitData.append("brand", formData.brand);
        submitData.append("stock", formData.stock);
        submitData.append("isFeatured", formData.isFeatured);
        submitData.append(
          "imageUrl",
          formData.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
        );

        if (imageFiles.length > 0) {
          imageFiles.forEach((file) => {
            submitData.append("img", file);
          });
        }

        await createProduct(submitData);
      }

      setShowProductModal(false);
      loadSellerData();
    } catch (err) {
      console.error("Product submission failed:", err);
      alert(err?.message || "Failed to save product.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        await deleteProduct(id);
        setProducts((prev) => prev.filter((p) => p._id !== id));
      } catch (e) {
        alert(e?.message || "Failed to delete product");
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus, `Status updated by merchant to ${newStatus}`);
      setSellerOrders((prev) =>
        prev.map((o) =>
          o._id === orderId || o.orderId === orderId ? { ...o, orderStatus: newStatus } : o
        )
      );
      alert(`Order updated to: ${newStatus}`);
    } catch (e) {
      alert("Failed to update order status");
    }
  };

  // 1. DEMO STATS: Provided only for Demo Merchant account to review fully populated dashboard
  const demoStats = [
    { label: "Demo Revenue", value: "₹18,450", change: "+14.2% demo metrics", positive: true },
    { label: "Orders Received", value: "28", change: "+6 simulated orders", positive: true },
    { label: "Active Listings", value: products.length > 0 ? products.length.toString() : "4", change: "In stock", positive: true },
    { label: "Seller Rating", value: "4.9 ★", change: "Top Rated Badge", positive: true },
  ];

  // 2. REAL STATS: For real registered accounts, calculate strictly from MongoDB!
  const realTotalRevenue = sellerOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const realLowStock = products.filter((p) => p.stock <= 5).length;
  const realStats = [
    {
      label: "Total Sales Revenue",
      value: "₹" + realTotalRevenue.toLocaleString("en-IN"),
      change: sellerOrders.length > 0 ? `${sellerOrders.length} orders total` : "No sales yet",
      positive: realTotalRevenue > 0,
    },
    {
      label: "Orders Received",
      value: sellerOrders.length.toString(),
      change: sellerOrders.length > 0 ? "Direct from database" : "Awaiting first order",
      positive: sellerOrders.length > 0,
    },
    {
      label: "Active Catalog Listings",
      value: products.length.toString(),
      change: `${realLowStock} low stock items`,
      positive: realLowStock === 0,
    },
    {
      label: "Merchant Status",
      value: "Active",
      change: "MongoDB Verified Account",
      positive: true,
    },
  ];

  const displayStats = isDemo ? (analytics?.stats?.length ? analytics.stats : demoStats) : realStats;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Seller Studio Header */}
        <div className="bg-[#0f172a] p-6 sm:p-8 rounded-3xl border border-slate-800 text-white shadow-xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <Store size={12} className="text-[#991b1b]" /> Verified Merchant
              </span>
              <span className="text-xs text-slate-400">
                {isDemo ? "Demo Sandbox Environment" : "Live MongoDB Account"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              NEO Seller Studio
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-lg">
              Manage inventory, fulfill orders, review store metrics, and launch new catalog drops.
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            <button
              onClick={openCreateModal}
              className="px-5 py-2.5 rounded-xl bg-[#991b1b] hover:bg-[#7f1d1d] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus size={15} /> Publish New Product
            </button>
          </div>
        </div>

        {!isDemo && <StoreLinkCard onManage={() => setActiveTab("storepage")} />}

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 dark:border-white/10 mb-6 sm:mb-8 gap-5 sm:gap-8 swipe-x -mx-4 px-4 sm:mx-0 sm:px-0">
          {[
            { id: "overview", label: "Studio Overview", icon: TrendingUp },
            { id: "products", label: `My Products (${products.length})`, icon: Package },
            { id: "orders", label: `Customer Orders (${sellerOrders.length})`, icon: Truck },
            { id: "location", label: "Shop Location", icon: MapPin },
            { id: "storepage", label: "My Store Page", icon: Store },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 min-h-11 pb-1 font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap border-b-2 ${
                  isSelected
                    ? "border-[#991b1b] text-[#991b1b]"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {hasShopLocation === false && activeTab !== "location" && !isDemo && (
          <button
            onClick={() => setActiveTab("location")}
            className="w-full mb-6 flex items-center gap-3 text-left px-4 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/20 text-xs cursor-pointer"
          >
            <MapPin size={18} className="text-amber-600 shrink-0" />
            <span>
              <span className="font-bold">Set your shop location.</span> Buyers nearby can then see how far you are in search results.
            </span>
          </button>
        )}

        {activeTab === "storepage" && <StoreSettings />}

        {activeTab === "location" && (
          <ShopLocationEditor onSaved={() => setHasShopLocation(true)} />
        )}

        {/* TAB 1: OVERVIEW & STATS */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {displayStats.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#131b2e] rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-sm"
                >
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {item.label}
                  </p>
                  <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                    {item.value}
                  </h3>
                  <div
                    className={`inline-flex items-center mt-2.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.positive
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-50 dark:bg-rose-950/40 text-rose-600"
                    }`}
                  >
                    {item.change}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Orders Overview */}
              <div className="lg:col-span-2 bg-white dark:bg-[#131b2e] rounded-3xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Recent Customer Activity
                  </h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-semibold text-[#991b1b] hover:underline"
                  >
                    View All Orders &rarr;
                  </button>
                </div>

                {sellerOrders.length === 0 && !isDemo ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    <Database size={24} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    No orders placed yet for your catalog listings in the database.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-white/5 text-slate-400 uppercase tracking-wider pb-2">
                          <th className="pb-2">Order ID</th>
                          <th className="pb-2">Customer</th>
                          <th className="pb-2">Amount</th>
                          <th className="pb-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {(sellerOrders.length > 0 ? sellerOrders : (analytics?.recentOrders || [])).slice(0, 5).map((ord) => (
                          <tr key={ord.id || ord._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="py-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                              {ord.orderId || ord.id || "#ORD-1092"}
                            </td>
                            <td className="py-3 font-medium">
                              {ord.shippingAddress?.fullName || ord.customer || "Customer"}
                            </td>
                            <td className="py-3 font-black text-slate-900 dark:text-white">
                              {typeof ord.totalAmount === "number" ? `₹${ord.totalAmount}` : (ord.amount || "₹3,499")}
                            </td>
                            <td className="py-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                {ord.orderStatus || ord.status || "Processing"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Top Seller Highlights */}
              <div className="bg-white dark:bg-[#131b2e] rounded-3xl p-6 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Top Performing Drops
                </h3>

                {products.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    No products published yet in your store.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {products.slice(0, 4).map((p) => (
                      <div
                        key={p._id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                      >
                        <img
                          src={p.images?.[0]?.name || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                          alt={p.name}
                          className="w-10 h-10 object-cover rounded-lg bg-white shrink-0"
                        />
                        <div className="grow truncate">
                          <p className="text-xs font-semibold truncate text-slate-800 dark:text-white">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Stock: {p.stock} • Sold: {p.soldCount || 0}
                          </p>
                        </div>
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          ₹{p.price}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MY PRODUCTS */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Catalog Listings ({products.length})
              </h2>
              <button
                onClick={openCreateModal}
                className="px-4 py-2 rounded-xl bg-[#991b1b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus size={14} /> Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#131b2e] rounded-3xl p-8 border border-slate-200 dark:border-white/10">
                <Package size={32} className="text-slate-400 mx-auto mb-2.5" />
                <h3 className="font-bold text-sm">No listings created yet in database</h3>
                <p className="text-xs text-slate-400 mt-1">Publish your first product to start making sales!</p>
                <button
                  onClick={openCreateModal}
                  className="mt-4 px-5 py-2 rounded-xl bg-[#991b1b] text-white text-xs font-bold"
                >
                  Create Product
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {products.map((prod) => (
                  <div
                    key={prod._id}
                    className="bg-white dark:bg-[#131b2e] rounded-3xl border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-sm flex flex-col justify-between"
                  >
                    <div className="relative aspect-square bg-slate-100 dark:bg-slate-800">
                      <img
                        src={prod.images?.[0]?.name || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300"}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/60 text-white text-[9px] font-bold uppercase">
                        {prod.category}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col grow justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-slate-400">
                            {prod.brand || "NEO"}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              prod.stock > 5 ? "text-emerald-600" : "text-rose-500"
                            }`}
                          >
                            {prod.stock} in stock
                          </span>
                        </div>
                        <h4 className="font-bold text-xs line-clamp-1">{prod.name}</h4>
                        <p className="text-xs font-black text-slate-900 dark:text-white mt-1">₹{prod.price}</p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                        <Link
                          to={`/productDetails/${prod._id}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
                          title="View on store"
                        >
                          <Eye size={15} />
                        </Link>
                        <div className="flex gap-1">
                          <button
                            onClick={() => openEditModal(prod)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#991b1b] cursor-pointer"
                            title="Edit listing"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete listing"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMER ORDERS */}
        {activeTab === "orders" && (
          <div className="bg-white dark:bg-[#131b2e] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Customer Orders Fulfillment ({sellerOrders.length})
            </h2>

            {sellerOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                <Package size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                No customer orders received yet in your account.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-white/5 text-slate-400 uppercase tracking-wider pb-2">
                      <th className="pb-2">Order ID</th>
                      <th className="pb-2">Buyer</th>
                      <th className="pb-2">Items</th>
                      <th className="pb-2">Amount</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Update Stage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {sellerOrders.map((ord) => (
                      <tr key={ord._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 font-mono font-bold text-slate-700 dark:text-slate-300">
                          {ord.orderId}
                        </td>
                        <td className="py-3">
                          <p className="font-semibold text-slate-800 dark:text-white">
                            {ord.shippingAddress?.fullName || ord.user?.name || "Customer"}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {ord.shippingAddress?.city}
                          </p>
                        </td>
                        <td className="py-3">
                          {ord.products?.map((p, i) => (
                            <p key={i} className="text-slate-600 dark:text-slate-300">
                              {p.name} (x{p.quantity})
                            </p>
                          ))}
                        </td>
                        <td className="py-3 font-black text-slate-900 dark:text-white">
                          ₹{ord.totalAmount}
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-3">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) =>
                              handleUpdateOrderStatus(ord._id, e.target.value)
                            }
                            className="px-2 py-1 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          >
                            <option value="placed">Placed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ADD / EDIT PRODUCT MODAL */}
        {showProductModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-[#131b2e] rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-slate-200 dark:border-white/10 shadow-2xl my-8">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingProduct ? "Edit Product Listing" : "Publish New Product to Catalog"}
                </h3>
                <button
                  onClick={() => setShowProductModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Product Title*
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Pure Silk Wrap Dress"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Category*
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Tech">Tech</option>
                      <option value="Watches">Watches</option>
                      <option value="Home">Home</option>
                      <option value="Grocery">Grocery</option>
                      <option value="Cake">Cake</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Price (₹)*
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="2999"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      MRP / Original (₹)
                    </label>
                    <input
                      type="number"
                      name="originalPrice"
                      value={formData.originalPrice}
                      onChange={handleInputChange}
                      placeholder="3999"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      placeholder="20"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Description*
                  </label>
                  <textarea
                    rows={2}
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Provide materials, fit, care instructions..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Color Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      name="colors"
                      value={formData.colors}
                      onChange={handleInputChange}
                      placeholder="Crimson, Gold, Slate"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Size Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      name="sizes"
                      value={formData.sizes}
                      onChange={handleInputChange}
                      placeholder="S, M, L, XL"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Image File or URL
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 mb-1.5 cursor-pointer"
                  />
                  <input
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleInputChange}
                    placeholder="Or enter direct Image URL (https://...)"
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  />

                  {imagePreviews.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {imagePreviews.map((src, i) => (
                        <img
                          key={i}
                          src={src}
                          alt="Preview"
                          className="w-12 h-12 object-cover rounded-xl border border-slate-200"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 border border-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#991b1b] hover:bg-[#7f1d1d] cursor-pointer"
                  >
                    {modalLoading ? "Saving..." : editingProduct ? "Update Product" : "Publish Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
