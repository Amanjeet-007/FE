import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, RotateCcw, CreditCard, Store, MessageCircle, Phone, Mail, ChevronRight } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { SupportScene } from "../components/ui/Illustrations";

const SUPPORT_EMAIL = "support@neoshop.com";
const SUPPORT_PHONE = "+911800100200";
const WHATSAPP = "https://wa.me/919876543210?text=Hi%20NEO%20Support";

const TOPICS = [
  { icon: MapPin, title: "Order & Delivery Tracking", desc: "Track order status & timeline", to: "/track", words: "order delivery tracking track shipped status" },
  { icon: RotateCcw, title: "Refunds & Returns", desc: "Initiate return or check refund", to: "/track", words: "refund return exchange replace money back" },
  { icon: CreditCard, title: "Payments & UPI Help", desc: "Failed payments & billing", to: "/payment", words: "payment upi card billing failed cod" },
  { icon: Store, title: "Merchant & Seller Support", desc: "Seller onboarding & tools", to: "/request", words: "seller merchant sell shop store onboarding" },
];

const FIELD = "w-full px-3.5 rounded-lg bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/15 text-base sm:text-sm text-[#121417] dark:text-white placeholder:text-[#9CA3AF] focus:border-[#D9532F] focus:outline-none focus:ring-2 focus:ring-[#D9532F]/15";

export default function CustomerService() {
  const [query, setQuery] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const topics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOPICS;
    return TOPICS.filter((t) => `${t.title} ${t.desc} ${t.words}`.toLowerCase().includes(q));
  }, [query]);

  // There is no ticket server yet: the message opens the shopper's own mail app, ready to send.
  const handleSubmit = (e) => {
    e.preventDefault();
    const body = `${formData.message}\n\n${formData.name}\n${formData.email}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("NEOSHOP support request")}&body=${encodeURIComponent(body)}`;
  };

  const contact = "min-h-11 px-4 inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B20] text-sm font-medium hover:border-[#D9532F] hover:text-[#D9532F]";

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] font-sans text-[#121417] dark:text-white transition-colors duration-200">
      <Navbar />

      <section className="bg-[#FBEDE6] dark:bg-[#181B20]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex items-center justify-between gap-6">
          <div className="w-full max-w-xl">
            <h1 className="text-3xl font-bold">How can we assist you?</h1>
            <div className="relative mt-4">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search help topics"
                placeholder="Search topics, orders, refunds..."
                className={`${FIELD} h-12 pl-10`}
              />
            </div>
          </div>
          <SupportScene className="hidden md:block w-60 shrink-0" />
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Self-Service Topics</h2>
          {topics.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topics.map(({ icon: Icon, title, desc, to }) => (
                <Link key={title} to={to} className="group min-h-20 p-4 rounded-xl bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10 hover:border-[#D9532F] flex items-center gap-3.5 transition-colors">
                  <Icon size={26} className="text-[#D9532F] shrink-0" strokeWidth={1.6} />
                  <span className="grow min-w-0">
                    <span className="block text-sm font-semibold">{title}</span>
                    <span className="block text-xs text-[#6B7280]">{desc}</span>
                  </span>
                  <ChevronRight size={18} className="text-[#9CA3AF] group-hover:translate-x-0.5 transition-transform" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="p-4 rounded-xl bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10 text-sm text-[#6B7280]">
              No topics match “{query}”. Send us a message and we will help.
            </p>
          )}

          <div className="mt-6 pt-6 border-t border-[#E5E7EB] dark:border-white/10 flex flex-wrap gap-3">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={contact}><MessageCircle size={17} className="text-[#10B981]" /> Chat on WhatsApp</a>
            <a href={`tel:${SUPPORT_PHONE}`} className={contact}><Phone size={17} className="text-[#D9532F]" /> Call 1800 100 200</a>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={contact}><Mail size={17} className="text-[#D9532F]" /> {SUPPORT_EMAIL}</a>
          </div>
        </div>

        <section className="self-start p-5 rounded-xl bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/10" aria-labelledby="msg-h">
          <h2 id="msg-h" className="text-lg font-semibold mb-4">Send us a message</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="text" aria-label="Name" placeholder="Name" autoComplete="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={`${FIELD} h-11`} required />
            <input type="email" aria-label="Email Address" placeholder="Email Address" autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={`${FIELD} h-11`} required />
            <textarea aria-label="Message" placeholder="Message" rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className={`${FIELD} py-3`} required />
            <button type="submit" className="w-full min-h-11 rounded-lg bg-[#D9532F] hover:bg-[#B8431F] text-white text-sm font-medium cursor-pointer">
              Send Message
            </button>
            <p className="text-[11px] text-[#6B7280]">This opens your email app with the message filled in.</p>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
