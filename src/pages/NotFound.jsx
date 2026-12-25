import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import EmptyState from "../components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115]">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState icon={Compass} title="Page not found" message="The page you opened does not exist or has moved.">
          <Link to="/" className="px-5 py-2.5 rounded-xl bg-[#D9532F] text-white text-xs font-bold">
            Go home
          </Link>
        </EmptyState>
      </main>
      <Footer />
    </div>
  );
}
