import { useEffect, useState } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import Toaster from "../ui/Toaster";
import useSession from "../../hooks/useSession";
import { loadShop } from "../../redux/features/shop";

export default function RootLayout() {
  const { pathname } = useLocation();
  const loadingRoute = useNavigation().state === "loading";
  const dispatch = useDispatch();
  const { getSession } = useSession();
  const user = getSession();
  const userId = user?._id || user?.id || null;
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    dispatch(loadShop(userId));
  }, [dispatch, userId]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    // "user" turns off movement for people who ask their OS to reduce motion.
    <MotionConfig reducedMotion="user">
      {loadingRoute && <div className="route-progress" role="progressbar" aria-label="Loading page" />}

      {/* Opacity only: a transform here would break sticky and fixed children. */}
      <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <Outlet />
      </motion.div>

      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="fixed right-4 bottom-36 md:bottom-24 z-40 p-3 rounded-full bg-[#D9532F] text-white shadow-lg cursor-pointer"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      <Toaster />
      <ScrollRestoration />
    </MotionConfig>
  );
}
