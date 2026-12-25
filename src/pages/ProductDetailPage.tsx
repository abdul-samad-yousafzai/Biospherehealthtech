import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublicProductBySlug, productCategoryLabel, productImageUrl, type Product } from "@/lib/products";
import NotFound from "@/pages/NotFound";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;

    getPublicProductBySlug(slug)
      .then(setProduct)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center text-sm text-neutral-500">Loading product...</div>;
  }

  if (!error && !product) return <NotFound />;

  if (error || !product) {
    return (
      <div className="min-h-screen bg-neutral-50 px-6 pb-20 pt-36 text-center">
        <h1 className="font-syne text-3xl font-bold text-neutral-900">Product unavailable</h1>
        <p className="mt-3 text-sm text-neutral-500">This item may have been unpublished or removed.</p>
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" />Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 lg:pt-28">
      <article>
        <header className="bg-gradient-dark py-16 text-white md:py-24">
          <div className="container max-w-5xl">
            <Link to="/products" className="inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white">
              <ArrowLeft className="h-4 w-4" />Back to all products
            </Link>
            <div className="mt-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{productCategoryLabel(product.category)}</p>
                <h1 className="mt-3 font-syne text-4xl font-bold leading-tight md:text-6xl">{product.name}</h1>
              </div>
              {product.price && <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-lg font-semibold text-accent">{product.price}</div>}
            </div>
          </div>
        </header>

        <div className="container max-w-5xl py-12 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft">
              {productImageUrl(product.image_path) ? (
                <img src={productImageUrl(product.image_path) || ""} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center bg-gradient-to-br from-primary/10 via-white to-accent/10 text-4xl font-syne font-bold text-primary/70">
                  {product.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft">
                <h2 className="font-syne text-2xl font-bold text-neutral-900">Overview</h2>
                <p className="mt-4 text-sm leading-7 text-neutral-600">{product.short_description || product.description || "Reliable medical technology designed for modern clinical environments."}</p>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-soft">
                <h3 className="font-syne text-xl font-bold text-neutral-900">Need help choosing the right solution?</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">Our team can recommend the best equipment configuration for your clinic, lab, or hospital environment.</p>
                <Link to="/contact" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  Contact our team <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {product.description && (
            <div className="mt-12 rounded-3xl border border-neutral-200 bg-white p-8 shadow-soft">
              <h2 className="font-syne text-2xl font-bold text-neutral-900">Product details</h2>
              <div className="mt-6 whitespace-pre-line text-base leading-8 text-neutral-700">{product.description}</div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
