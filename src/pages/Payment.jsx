import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { CreditCard, ShieldCheck, Plus, Check, Trash2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function Payment() {
  const [methods, setMethods] = useState([
    {
      id: "card-1",
      type: "Visa Platinum",
      last4: "4242",
      expiry: "12/28",
      isDefault: true,
      icon: "💳",
    },
    {
      id: "upi-1",
      type: "UPI (Google Pay)",
      handle: "neo.shopper@okhdfcbank",
      isDefault: false,
      icon: "📱",
    },
    {
      id: "cod",
      type: "Cash on Delivery",
      description: "Pay with cash or UPI QR upon doorstep arrival",
      isDefault: false,
      icon: "🚚",
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCard, setNewCard] = useState({ name: "", number: "", expiry: "" });

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.number || !newCard.expiry) return;
    const last4 = newCard.number.slice(-4) || "8899";
    setMethods([
      ...methods,
      {
        id: "card-" + Date.now(),
        type: "Mastercard Credit",
        last4,
        expiry: newCard.expiry,
        isDefault: false,
        icon: "💳",
      },
    ]);
    setShowAddModal(false);
    setNewCard({ name: "", number: "", expiry: "" });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0ea5e9] hover:underline mb-2"
            >
              <ArrowLeft size={14} /> Back to Profile
            </Link>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
              <CreditCard className="text-[#d97706]" /> Payment Methods & Billing
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manage saved payment options for express checkout across the NEO Marketplace.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#dc143c] to-[#d97706] text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={16} /> Add Method
          </button>
        </div>

        {/* Methods List */}
        <div className="space-y-4">
          {methods.map((m) => (
            <div
              key={m.id}
              className="p-5 rounded-3xl bg-white dark:bg-[#131b2e] border border-slate-200/80 dark:border-white/10 shadow-sm flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl">{m.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {m.type}
                    </h3>
                    {m.isDefault && (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {m.last4 ? `•••• •••• •••• ${m.last4} (Expires ${m.expiry})` : m.handle || m.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!m.isDefault && (
                  <button
                    onClick={() => {
                      setMethods(
                        methods.map((item) => ({
                          ...item,
                          isDefault: item.id === m.id,
                        }))
                      );
                    }}
                    className="text-xs font-bold text-[#0ea5e9] hover:underline"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => setMethods(methods.filter((item) => item.id !== m.id))}
                  className="p-2 text-slate-400 hover:text-rose-500 rounded-xl"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Security badge */}
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/40 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3">
          <ShieldCheck size={20} className="text-emerald-500 shrink-0" />
          <span>
            Payment credentials are tokenized and protected using PCI-DSS compliant 256-bit encryption. We never store raw card CVV numbers.
          </span>
        </div>

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#131b2e] rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 dark:border-white/10 shadow-2xl space-y-4">
              <h3 className="text-lg font-bold">Add Payment Method</h3>
              <form onSubmit={handleAddCard} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Name on Card</label>
                  <input
                    type="text"
                    value={newCard.name}
                    onChange={(e) => setNewCard({ ...newCard, name: e.target.value })}
                    placeholder="e.g. Amanjeet Kumar"
                    className="w-full px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Card Number</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={newCard.number}
                    onChange={(e) => setNewCard({ ...newCard, number: e.target.value })}
                    placeholder="4242 •••• •••• ••••"
                    className="w-full px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      maxLength={5}
                      value={newCard.expiry}
                      onChange={(e) => setNewCard({ ...newCard, expiry: e.target.value })}
                      placeholder="12/28"
                      className="w-full px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">CVV</label>
                    <input
                      type="password"
                      maxLength={3}
                      placeholder="•••"
                      className="w-full px-4 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-[#dc143c] rounded-xl"
                  >
                    Save Card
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
