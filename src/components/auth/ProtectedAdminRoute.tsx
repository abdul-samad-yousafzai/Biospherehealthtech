import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ProtectedAdminRoute() {
  const { session, admin, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-neutral-50 text-neutral-500">Checking admin session...</div>;
  }

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (!admin) {
    return (
      <main className="min-h-screen grid place-items-center bg-neutral-50 px-6">
        <section className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-elegant">
          <h1 className="font-syne text-2xl font-bold text-neutral-900">Access denied</h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            This account is signed in but is not authorized to access the Biosphere admin panel.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-6 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5"
          >
            Sign out
          </button>
        </section>
      </main>
    );
  }

  return <Outlet />;
}