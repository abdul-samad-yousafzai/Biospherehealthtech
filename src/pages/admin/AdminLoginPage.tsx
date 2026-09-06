import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { session, admin, loading, authError, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/admin";
  const { register, handleSubmit, formState: { errors, isSubmitting }, clearErrors, setError } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (!loading && session && admin) navigate(from, { replace: true });
  }, [admin, from, loading, navigate, session]);

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-neutral-900 text-white/70">Loading secure sign in...</div>;
  }

  if (session && admin) return <Navigate to={from} replace />;

  async function onSubmit(values: LoginValues) {
    clearErrors("root");
    const { error } = await signIn(values.email, values.password);
    if (error) setError("root", { message: error.message });
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-dark px-6 py-10">
      <div className="absolute inset-0 grid-pattern opacity-60" />
      <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
      <div className="absolute -right-32 bottom-1/4 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center">
        <BrandLogo light />
        <section className="mt-8 rounded-3xl border border-white/10 bg-white/95 p-7 shadow-elegant sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Secure workspace</p>
          <h1 className="mt-2 font-syne text-3xl font-bold text-neutral-900">Admin sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">Sign in with an authorized Biosphere Healthtech administrator account.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-medium text-neutral-700">Email address</label>
              <input id="admin-email" type="email" autoComplete="email" {...register("email")} className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" placeholder="admin@example.com" />
              {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-neutral-700">Password</label>
              <input id="admin-password" type="password" autoComplete="current-password" {...register("password")} className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" placeholder="Your password" />
              {errors.password && <p className="mt-1.5 text-xs text-destructive">{errors.password.message}</p>}
            </div>
            {(errors.root?.message || authError) && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{errors.root?.message || authError}</p>}
            <button type="submit" disabled={isSubmitting} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-5 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? "Signing in..." : "Sign in securely"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}