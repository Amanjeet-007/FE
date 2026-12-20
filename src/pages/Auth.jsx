import { useState } from "react";
import { useDispatch } from "react-redux";
import { loginUser, signup } from "../Api/auth";
import { authenticated } from "../redux/features/auth";
import { useNavigate, useLocation } from "react-router-dom";
import useSession from "../hooks/useSession.js";
import { Eye, EyeOff, ShieldCheck, ArrowRight, Store, ShoppingBag, UserCheck } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const { saveSession } = useSession();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const from = useLocation().state?.from;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleQuickDemoLogin = async (demoEmail, demoPassword, targetRole) => {
    setFormData({
      name: targetRole === "seller" ? "NEO Atelier (Demo)" : "Amanjeet (Demo)",
      email: demoEmail,
      password: demoPassword,
    });
    setLoading(true);
    setError("");

    try {
      const res = await loginUser({
        email: demoEmail,
        password: demoPassword,
      });

      if (res.data?.success) {
        dispatch(authenticated());
        saveSession(res.data.user, res.data.token);
        if (targetRole === "seller") {
          navigate(from || "/deskboard", { replace: true });
        } else {
          navigate(from || "/", { replace: true });
        }
      }
    } catch (err) {
      setError(err?.message || "Demo login failed. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        if (!formData.email || !formData.password) {
          setError("Please fill in both email and password");
          setLoading(false);
          return;
        }

        const res = await loginUser({
          email: formData.email,
          password: formData.password,
        });

        if (res.data?.success) {
          dispatch(authenticated());
          saveSession(res.data.user, res.data.token);
          if (res.data.user.role === "seller") {
            navigate(from || "/deskboard", { replace: true });
          } else {
            navigate(from || "/", { replace: true });
          }
        }
      } else {
        if (!formData.name || !formData.email || !formData.password) {
          setError("Please provide all required fields");
          setLoading(false);
          return;
        }

        const res = await signup({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role,
        });

        if (res.data?.success) {
          dispatch(authenticated());
          saveSession(res.data.user, res.data.token);
          if (role === "seller") {
            navigate(from || "/deskboard", { replace: true });
          } else {
            navigate(from || "/", { replace: true });
          }
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(err?.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#131b2e] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#991b1b] text-white shadow-sm mb-3 font-black text-lg">
              N
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {isLogin ? "Sign In to NEOSHOP" : "Create Real Account"}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isLogin
                ? "Enter your credentials or choose a quick demo account"
                : "Real accounts are saved directly to MongoDB"}
            </p>
          </div>

          {/* QUICK DEMO ACCOUNTS BOX */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserCheck size={12} className="text-[#991b1b]" /> 1-Click Demo Accounts
              </span>
              <span className="text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded">
                Pre-Loaded
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin("buyer@test.com", "demo123", "user")}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131b2e] hover:border-[#991b1b] text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
                  <ShoppingBag size={13} className="text-[#991b1b]" /> Demo Buyer
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">buyer@test.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin("seller@test.com", "demo123", "seller")}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131b2e] hover:border-[#b45309] text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
                  <Store size={13} className="text-[#b45309]" /> Demo Seller
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">seller@test.com</p>
              </button>
            </div>
          </div>

          {/* Role Switcher (Sign Up only) */}
          {!isLogin && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold text-xs transition-all ${
                  role === "user"
                    ? "bg-white dark:bg-[#1e293b] text-[#991b1b] shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <ShoppingBag size={13} /> Buyer Account
              </button>
              <button
                type="button"
                onClick={() => setRole("seller")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl font-bold text-xs transition-all ${
                  role === "seller"
                    ? "bg-[#991b1b] text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Store size={13} /> Seller Account
              </button>
            </div>
          )}

          {/* Error Notice */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-600 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Amanjeet Kumar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white pr-9"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#991b1b] hover:bg-[#7f1d1d] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : (
                <>
                  {isLogin ? "Sign In to Account" : "Register Real Account in Database"}
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Switch Login / Signup */}
          <div className="pt-4 border-t border-slate-100 dark:border-white/5 text-center text-xs">
            <span className="text-slate-400">
              {isLogin ? "Don't have an account yet?" : "Already registered?"}{" "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              className="font-bold text-[#991b1b] hover:underline cursor-pointer"
            >
              {isLogin ? "Create account" : "Sign in here"}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck size={13} className="text-emerald-500" />
            <span>MongoDB Atlas Connected • 100% Real Database Persistence</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
