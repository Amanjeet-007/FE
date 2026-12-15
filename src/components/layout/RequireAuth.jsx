import { Navigate, Outlet, useLocation } from "react-router-dom";
import useSession from "../../hooks/useSession";

// UI guard only; the backend must still check every request.
export default function RequireAuth() {
  const { getSession } = useSession();
  const { pathname, search } = useLocation();

  if (!getSession()) {
    return <Navigate to="/auth" replace state={{ from: pathname + search }} />;
  }
  return <Outlet />;
}
