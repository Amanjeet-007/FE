import { useRouteError } from "react-router-dom";
import EmptyState from "../components/ui/EmptyState";

// Shown instead of a blank screen when a page crashes or its code fails to download.
export default function RouteError() {
  const error = useRouteError();
  console.error(error);

  return (
    <div role="alert" className="min-h-screen flex items-center justify-center p-6 bg-[#FAF9F6] dark:bg-[#0F1115]">
      <div className="w-full max-w-md">
        <EmptyState variant="error" title="Something went wrong" message="Connection failed. Please check your network and try again.">
          <button onClick={() => window.location.reload()}>Reload Page</button>
          <a href="/" className="inline-flex items-center min-h-10 px-5 rounded-xl text-sm font-medium text-[#6B7280] hover:text-[#D9532F]">Go home</a>
        </EmptyState>
      </div>
    </div>
  );
}
