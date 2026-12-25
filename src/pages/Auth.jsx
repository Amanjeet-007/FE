import { useState } from "react";
import { useDispatch } from "react-redux";
import { loginUser, signup } from "../Api/auth";
import { authenticated } from "../redux/features/auth";
import { useNavigate, useLocation, Link } from "react-router-dom";
import useSession from "../hooks/useSession.js";
import { Eye, EyeOff, Store, ShoppingBag, UserCheck } from "lucide-react";
import { LogoMark } from "../components/common/Logo";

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
          // Seller accounts are approved by our team: start the shop application right away.
          navigate(role === "seller" ? "/request" : from || "/", { replace: true });
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(err?.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const FIELD = "w-full h-11 px-3.5 rounded-lg bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-white/15 text-base sm:text-sm text-[#121417] dark:text-white placeholder:text-[#9CA3AF] focus:border-[#D9532F] focus:outline-none focus:ring-2 focus:ring-[#D9532F]/15";
  const LABEL = "block text-sm font-medium text-[#121417] dark:text-slate-200 mb-1.5";
  const switchTo = (login) => {
    setIsLogin(login);
    setError("");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-[#0F1115] font-sans">
      {/* Brand panel (desktop) */}
      <aside className="hidden lg:flex flex-col bg-[#FEE4D7] min-h-screen lg:sticky lg:top-0 lg:h-screen overflow-hidden">
        <div className="shrink-0 px-12 pt-10 xl:pt-12 pb-2 text-center">
          <Link to="/" className="flex items-center justify-center gap-2.5" aria-label="NEOSHOP home">
            <LogoMark className="w-9 h-9" />
            <span className="text-2xl font-bold text-[#121417]">NEOSHOP</span>
          </Link>
          <h2 className="mt-5 text-3xl xl:text-4xl font-bold leading-tight text-[#121417]">
            India&apos;s Multi-Seller Marketplace
          </h2>
          <p className="mt-2 text-base text-[#6B4A3D]">Curated drops from independent local stores</p>
        </div>
        {/* The picture takes whatever height is left, so the text above can never overlap it. */}
        <div className="relative grow min-h-[260px]">
          <img
            src="/auth-market.webp"
            alt="A busy Indian market street with independent shops, shoppers and a delivery rider"
            width="1000"
            height="1063"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-bottom [mask-image:linear-gradient(to_bottom,transparent,black_28%)]"
          />
        </div>
      </aside>

      {/* Form */}
      <main className="flex flex-col justify-center px-5 sm:px-10 py-10">
        <div className="w-full max-w-sm mx-auto">
          <Link to="/" className="lg:hidden flex items-center justify-center gap-2 mb-6" aria-label="NEOSHOP home">
            <LogoMark className="w-8 h-8" />
            <span className="text-xl font-bold text-[#121417] dark:text-white">NEOSHOP</span>
          </Link>

          <h1 className="text-2xl font-bold text-center text-[#121417] dark:text-white">Welcome to NEOSHOP</h1>

          <div role="tablist" className="mt-6 grid grid-cols-2 border-b border-[#E5E7EB] dark:border-white/10">
            {[["Sign In", true], ["Create Account", false]].map(([label, login]) => (
              <button
                key={label}
                role="tab"
                aria-selected={isLogin === login}
                type="button"
                onClick={() => switchTo(login)}
                className={`min-h-11 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                  isLogin === login ? "border-[#D9532F] text-[#D9532F]" : "border-transparent text-[#6B7280] hover:text-[#121417] dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {!isLogin && (
            <div className="mt-5 grid grid-cols-2 gap-2 p-1 bg-[#F3F4F6] dark:bg-slate-800 rounded-xl">
              {[["user", "Buyer Account", ShoppingBag], ["seller", "Seller Account", Store]].map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  aria-pressed={role === value}
                  className={`min-h-10 flex items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    role === value ? "bg-white dark:bg-[#0F1115] text-[#D9532F] shadow-sm" : "text-[#6B7280]"
                  }`}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div role="alert" className="mt-5 p-3 rounded-lg bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-500/30 text-[#B91C1C] dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="auth-name" className={LABEL}>Full Name</label>
                <input id="auth-name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} placeholder="e.g. Aarav Sharma" className={FIELD} required={!isLogin} />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className={LABEL}>Email Address</label>
              <input id="auth-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className={FIELD} required />
            </div>

            <div>
              <label htmlFor="auth-password" className={LABEL}>Password</label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`${FIELD} pr-11`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-[#6B7280] hover:text-[#121417] dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-11 rounded-lg font-medium text-sm text-white bg-[#D9532F] hover:bg-[#B8431F] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Please wait...
                </>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wide text-[#6B7280]">
            <span className="grow h-px bg-[#E5E7EB] dark:bg-white/10" />
            Or quick demo access
            <span className="grow h-px bg-[#E5E7EB] dark:bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              ["Demo Buyer", "buyer@test.com", "user", UserCheck],
              ["Demo Seller", "seller@test.com", "seller", Store],
            ].map(([label, demoEmail, demoRole, Icon]) => (
              <button
                key={label}
                type="button"
                disabled={loading}
                onClick={() => handleQuickDemoLogin(demoEmail, "demo123", demoRole)}
                className="min-h-14 p-3 rounded-lg border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B20] hover:border-[#D9532F] flex items-center gap-2.5 text-left transition-colors cursor-pointer disabled:opacity-60"
              >
                <Icon size={20} className="text-[#D9532F] shrink-0" />
                <span>
                  <span className="block text-sm font-medium text-[#121417] dark:text-white">{label}</span>
                  <span className="block text-[11px] text-[#6B7280]">1-Click Access</span>
                </span>
              </button>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-[#6B7280]">
            {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
            <button type="button" onClick={() => switchTo(!isLogin)} className="font-medium text-[#D9532F] hover:underline cursor-pointer">
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
