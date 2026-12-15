import { useState, useEffect } from "react";
import {
  Package,
  MapPin,
  Heart,
  Settings,
  LogOut,
  CreditCard,
  User as UserIcon,
  Store,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import useSession from "../hooks/useSession";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { logout, getMe } from "../Api/auth";
import SignOutModal from "../components/common/Signout";

export default function Profile() {
  const { getSession, removeSession, saveSession } = useSession();
  const user = getSession();
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [profileData, setProfileData] = useState(user);

  useEffect(() => {
    async function refreshUser() {
      try {
        const res = await getMe();
        if (res.data?.user) {
          setProfileData(res.data.user);
          saveSession(res.data.user);
        }
      } catch (e) {
        // ignore
      }
    }
    if (user) {
      refreshUser();
    }
  }, []);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleLogout = async () => {
    try {
      await logout();
      removeSession();
      setIsModalOpen(false);
      navigate("/");
      window.location.reload();
    } catch (err) {
      removeSession();
      navigate("/");
    }
  };

  const menuItems = [
    {
      icon: Package,
      label: "My Orders & Tracking",
      desc: "Track real-time delivery or re-order past items",
      color: "text-[#0ea5e9] bg-sky-50 dark:bg-sky-950/50",
      path: "/order",
    },
    {
      icon: Heart,
      label: "My Saved Wishlist",
      desc: "Items you've bookmarked for later purchase",
      color: "text-[#dc143c] bg-rose-50 dark:bg-rose-950/50",
      path: "/wishlist",
    },
    {
      icon: CreditCard,
      label: "Payment & Billing",
      desc: "Manage cards, UPI handles, and saved methods",
      color: "text-[#d97706] bg-amber-50 dark:bg-amber-950/50",
      path: "/payment",
    },
    {
      icon: Settings,
      label: "Account & Dual API Settings",
      desc: "Appearance themes, notifications & network mode",
      color: "text-slate-600 bg-slate-100 dark:bg-slate-800",
      path: "/settings",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Profile Header Card */}
        <div className="bg-white dark:bg-[#131b2e] p-6 sm:p-8 rounded-[2.5rem] border border-slate-200/80 dark:border-white/10 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-[#dc143c] via-[#d97706] to-[#0ea5e9] p-[3px] shadow-lg shadow-rose-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[21px] flex items-center justify-center text-white font-black text-2xl">
                {profileData?.name ? profileData.name.charAt(0).toUpperCase() : "U"}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {profileData?.name || "NEO Member"}
                </h1>
                <span className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600" title="Verified">
                  <CheckCircle size={14} />
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{profileData?.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 dark:bg-rose-950/50 text-[#dc143c] border border-rose-500/20">
                  {profileData?.role === "seller" ? "Merchant Partner" : "Shopper Member"}
                </span>
                <span className="text-[11px] text-slate-400">
                  Joined {new Date(profileData?.createdAt || Date.now()).getFullYear()}
                </span>
              </div>
            </div>
          </div>

          {/* Seller Status CTA */}
          <div className="shrink-0">
            {profileData?.role === "seller" ? (
              <Link
                to="/deskboard"
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#d97706] to-[#f59e0b] text-white text-xs font-black shadow-lg shadow-amber-500/25 flex items-center gap-2 hover:scale-105 transition-all"
              >
                <Store size={16} /> Open Seller Studio
              </Link>
            ) : (
              <Link
                to="/request"
                className="px-5 py-3 rounded-2xl border-2 border-[#d97706] text-[#d97706] hover:bg-[#d97706] hover:text-white text-xs font-black transition-all flex items-center gap-2"
              >
                <Store size={16} /> Become a Seller
              </Link>
            )}
          </div>
        </div>

        {/* Quick Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                to={item.path}
                className="p-5 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-lg hover:border-[#dc143c]/30 transition-all flex items-center gap-4 group"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#dc143c] transition-colors">
                    {item.label}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Sign Out Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              Terminate Active Session
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Securely sign out of this device. Your cart and wishlist will remain saved.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </main>

      {/* Sign Out Confirmation Modal */}
      {isModalOpen && (
        <SignOutModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={handleLogout}
        />
      )}

      <Footer />
    </div>
  );
}