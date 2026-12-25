import { createBrowserRouter } from "react-router-dom";
import RootLayout from "./components/layout/RootLayout.jsx";
import RequireAuth from "./components/layout/RequireAuth.jsx";
import RouteError from "./pages/RouteError.jsx";
import NotFound from "./pages/NotFound.jsx";
import Home from "./pages/Home.jsx";

// Every page except Home is downloaded only when first visited.
const page = (load) => async () => ({ Component: (await load()).default });

export const App = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    // Shown while a lazy page's code downloads on a direct visit or refresh.
    HydrateFallback: () => <div className="route-progress" role="progressbar" aria-label="Loading page" />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/store", lazy: page(() => import("./pages/Store.jsx")) },
      { path: "/auth", lazy: page(() => import("./pages/Auth.jsx")) },
      { path: "/service", lazy: page(() => import("./pages/Service.jsx")) },
      { path: "/settings", lazy: page(() => import("./pages/Settings.jsx")) },
      { path: "/productDetails/:id", lazy: page(() => import("./pages/ProductDetails.jsx")) },
      { path: "/s/:slug", lazy: page(() => import("./pages/ShopStore.jsx")) },
      { path: "/searched/:productname", lazy: page(() => import("./pages/Searched.jsx")) },
      {
        element: <RequireAuth />,
        children: [
          { path: "/cart", lazy: page(() => import("./pages/Cart.jsx")) },
          { path: "/profile", lazy: page(() => import("./pages/Profile.jsx")) },
          { path: "/wishlist", lazy: page(() => import("./pages/Wishlist.jsx")) },
          { path: "/track", lazy: page(() => import("./pages/OrderTracker.jsx")) },
          { path: "/order", lazy: page(() => import("./pages/OrderTracker.jsx")) },
          { path: "/deskboard", lazy: page(() => import("./pages/Deskboard.jsx")) },
          { path: "/admin", lazy: page(() => import("./pages/Admin.jsx")) },
          { path: "/request", lazy: page(() => import("./pages/BecomeASeller.jsx")) },
          { path: "/payment", lazy: page(() => import("./pages/Payment.jsx")) },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
