import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getActiveProductCategories, type ProductCategoryRecord } from "@/lib/productCategories";

export function ProductCategories() {
  const [categories, setCategories] = useState<ProductCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getActiveProductCategories()
      .then((activeCategories) => {
        if (active) setCategories(activeCategories);
      })
      .catch((loadError: unknown) => {
        const message = loadError instanceof Error ? loadError.message : "Unable to load product categories.";
        if (active) setError(message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || (!error && categories.length === 0)) return null;
  if (error) {
    return (
      <div className="container py-4">
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Unable to load product categories.
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby="product-categories-heading" className="bg-neutral-50 py-20 md:py-28">
      <div className="container">
        <h2 id="product-categories-heading" className="mb-10 text-center font-syne text-4xl font-bold text-neutral-900 md:text-5xl">
          Product Categories
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              to="/products"
              className="group flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant"
            >
              <h3 className="font-syne text-lg font-bold text-neutral-900">{category.name}</h3>
              <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
