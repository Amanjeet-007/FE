import { useState, useEffect } from "react";
import { Package, Heart, Settings, LogOut, CreditCard, Store, ShieldCheck, CheckCircle } from "lucide-react";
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

  const address = profileData?.address;
  const hasAddress = Boolean(address?.line1 || address?.city);
  const isSeller = profileData?.role === "seller";
  const phone = profileData?.phone || address?.phone;

  const actions = [
    { icon: Package, label: "My Orders", to: "/order" },
    { icon: Heart, label: "Saved Wishlist", to: "/wishlist" },
    isSeller ? { icon: Store, label: "Seller Studio", to: "/deskboard" } : { icon: Store, label: "Become a Seller", to: "/request" },
    { icon: Settings, label: "Settings", to: "/settings" },
  ];
  const card = "bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10 rounded-xl";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-[#121417] dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4 pb-24">
        <section className={`${card} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-full bg-[#FBEDE6] text-[#D9532F] flex items-center justify-center text-2xl font-bold">
              {profileData?.name ? profileData.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold truncate">{profileData?.name || "NEO Member"}</h1>
              <p className="text-sm text-[#6B7280] truncate">
                {profileData?.email}
                {phone ? ` • ${phone}` : ""}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#D9532F] text-white text-xs font-medium">
            <CheckCircle size={14} /> {isSeller ? "Merchant Partner" : "Verified Customer"}
          </span>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className={`${card} p-4 sm:p-5 flex flex-col`} aria-labelledby="addr-h">
            <h2 id="addr-h" className="text-base font-semibold mb-3">Saved Delivery Address</h2>
            {hasAddress ? (
              <>
                <span className="self-start px-2 py-0.5 rounded-md bg-[#FBEDE6] text-[#D9532F] text-xs font-medium mb-2">Default</span>
                <p className="text-sm leading-6">
                  {address.fullName && <span className="block font-medium">{address.fullName}</span>}
                  {[address.line1, address.line2].filter(Boolean).join(", ")}
                  <br />
                  {[address.city, address.state].filter(Boolean).join(", ")}
                  {address.pincode ? ` - ${address.pincode}` : ""}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#6B7280]">No saved address yet. You enter your delivery address at checkout.</p>
            )}
            <Link to="/cart" className="mt-4 self-start inline-flex items-center min-h-10 px-4 rounded-lg border border-[#D1D5DB] dark:border-white/20 text-sm font-medium hover:border-[#D9532F] hover:text-[#D9532F]">
              {hasAddress ? "Edit Address" : "Go to Bag"}
            </Link>
          </section>

          <section className={`${card} p-4 sm:p-5 flex flex-col`} aria-labelledby="pay-h">
            <h2 id="pay-h" className="text-base font-semibold mb-3">Saved Payment Methods</h2>
            <p className="text-sm text-[#6B7280]">Manage your UPI handles and cards, or choose Cash on Delivery at checkout.</p>
            <ul className="mt-3 text-sm space-y-2">
              <li className="flex items-center gap-2"><CreditCard size={16} className="text-[#6B7280]" /> UPI handles and cards</li>
              <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#6B7280]" /> Cash on Delivery</li>
            </ul>
            <Link to="/payment" className="mt-4 flex items-center justify-center gap-1.5 min-h-11 rounded-lg border border-dashed border-[#D9532F] text-[#D9532F] text-sm font-medium hover:bg-[#FBEDE6]/60">
              + Add New Payment Method
            </Link>
          </section>
        </div>

        <nav aria-label="Account shortcuts" className={`${card} grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] dark:divide-white/10 overflow-hidden`}>
          {actions.map(({ icon: Icon, label, to }) => (
            <Link key={label} to={to} className="min-h-14 flex items-center justify-center gap-2 text-sm font-medium hover:bg-[#FBEDE6]/50 dark:hover:bg-white/5 hover:text-[#D9532F] border-[#E5E7EB] dark:border-white/10 [&:nth-child(odd)]:border-r sm:[&:nth-child(odd)]:border-r-0">
              <Icon size={16} /> {label}
            </Link>
          ))}
          <button onClick={() => setIsModalOpen(true)} className="min-h-14 col-span-2 sm:col-span-1 flex items-center justify-center gap-2 text-sm font-medium text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer">
            <LogOut size={16} /> Log Out
          </button>
        </nav>
      </main>

      {isModalOpen && <SignOutModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onConfirm={handleLogout} />}

      <Footer />
    </div>
  );
}
