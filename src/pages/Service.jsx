import { useState } from "react";
import { Phone, Mail, MessageSquare, ShieldCheck, Truck, RefreshCcw, HelpCircle, Send, CheckCircle } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { Link } from "react-router-dom";

export default function CustomerService() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", message: "" });
    }, 4000);
  };

  const contactOptions = [
    {
      icon: <MessageSquare size={24} className="text-[#0ea5e9]" />,
      title: "Live Concierge Chat",
      desc: "Average response: under 2 mins",
      action: "Start Chat",
      href: "https://wa.me/919876543210?text=Hi%20NEO%20Support",
    },
    {
      icon: <Mail size={24} className="text-[#dc143c]" />,
      title: "Email Resolution",
      desc: "support@neoshop.com",
      action: "Send Email",
      href: "mailto:support@neoshop.com",
    },
    {
      icon: <Phone size={24} className="text-[#d97706]" />,
      title: "Priority Helpline",
      desc: "+91 1800 100 200 (Toll Free)",
      action: "Call Now",
      href: "tel:+911800100200",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] font-sans text-slate-900 dark:text-white transition-colors duration-200">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#0b0f19] via-[#131b2e] to-[#1e1b4b] text-white py-16 px-6 text-center border-b border-white/10">
        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-rose-500/20 text-[#dc143c] border border-rose-500/30">
          24/7 Dedicated Support
        </span>
        <h1 className="text-3xl md:text-5xl font-black mt-3 mb-2">How can we assist you?</h1>
        <p className="text-slate-300 max-w-xl mx-auto text-xs sm:text-sm">
          Experience concierge assistance. Whether you are tracking an order or inquiring about seller partnerships, we are here for you.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 pb-20">
        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {contactOptions.map((item, index) => (
            <div
              key={index}
              className="bg-white dark:bg-[#131b2e] p-6 rounded-3xl shadow-xl border border-slate-200/80 dark:border-white/10 transition-all hover:-translate-y-1"
            >
              <div className="mb-4 bg-slate-100 dark:bg-slate-800 w-fit p-3 rounded-2xl">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold mb-1 text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-slate-400 text-xs mb-4">{item.desc}</p>
              <a
                href={item.href}
                className="text-xs font-black text-[#dc143c] hover:underline flex items-center gap-1"
              >
                {item.action} &rarr;
              </a>
            </div>
          ))}
        </div>

        {/* Quick Help & Direct Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-black mb-6">Self-Service Topics</h2>
            <div className="space-y-3">
              {[
                { icon: <Truck size={20} className="text-[#0ea5e9]" />, label: "Track Your Active Order", path: "/track" },
                { icon: <RefreshCcw size={20} className="text-[#d97706]" />, label: "Returns, Refunds & Exchanges", path: "/track" },
                { icon: <ShieldCheck size={20} className="text-[#dc143c]" />, label: "100% Genuine Buyer Protection", path: "/store" },
                { icon: <HelpCircle size={20} className="text-emerald-500" />, label: "Become a Registered Seller", path: "/request" },
              ].map((topic, i) => (
                <Link
                  key={i}
                  to={topic.path}
                  className="flex items-center justify-between p-4 bg-white dark:bg-[#131b2e] rounded-2xl border border-slate-200/80 dark:border-white/10 hover:border-[#dc143c] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    {topic.icon}
                    <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                      {topic.label}
                    </span>
                  </div>
                  <span className="text-slate-400 group-hover:translate-x-1 transition-transform">›</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white dark:bg-[#131b2e] p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80 dark:border-white/10">
            <h3 className="text-xl font-bold mb-4">Send Direct Inquiry</h3>
            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-center space-y-2">
                <CheckCircle size={32} className="mx-auto text-emerald-500" />
                <h4 className="font-bold text-sm">Message Sent Successfully!</h4>
                <p className="text-xs">Our concierge team will respond to your email within 2 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  required
                />
                <input
                  type="email"
                  placeholder="Your Email Address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  required
                />
                <textarea
                  placeholder="How can our support team assist you today?"
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#dc143c] to-[#d97706] text-white py-3.5 rounded-xl font-bold text-xs shadow-lg shadow-rose-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send size={14} /> Submit Support Ticket
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}