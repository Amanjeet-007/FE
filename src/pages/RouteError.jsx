import { useRouteError } from "react-router-dom";

// Shown instead of a blank screen when a page crashes or its code fails to download.
export default function RouteError() {
  const error = useRouteError();
  console.error(error);

  return (
    <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-white">
      <h1 className="text-xl font-black">Something went wrong</h1>
      <p className="text-xs text-slate-500">Reload the page to try again.</p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="px-5 py-2.5 rounded-xl bg-[#991b1b] text-white text-xs font-bold">
          Reload
        </button>
        <a href="/" className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
          Go home
        </a>
      </div>
    </div>
  );
}
