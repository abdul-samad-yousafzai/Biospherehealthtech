import { useEffect, useMemo, useState } from "react";
import { ArrowRight, PackageSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getProducts, productCategoryLabel, productImageUrl, type Product } from "@/lib/products";
import { getActiveProductCategories, type ProductCategoryRecord } from "@/lib/productCategories";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategoryRecord[]>([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getProducts(true), getActiveProductCategories()])
      .then(([publishedProducts, activeCategories]) => {
        setProducts(publishedProducts);
        setCategories(activeCategories);
      })
      .catch(() => setError("Unable to load our products at the moment."))
      .finally(() => setLoading(false));
  }, []);

  const categoryOptions = useMemo(
    () => ["all", ...categories.map((category) => category.slug)],
    [categories],
  );

  const visibleProducts = useMemo(
    () => (category === "all" ? products : products.filter((product) => product.category === category)),
    [category, products],
  );

  const featured = products.find((product) => product.is_featured) ?? products[0];

  return (
    <div className="pt-24 lg:pt-28">
      <section className="relative overflow-hidden bg-neutral-50 py-20 md:py-28">
        <div className="absolute inset-0 hex-pattern opacity-70" />
        <div className="container relative">
          <SectionHeader
            headingAs="h1"
            eyebrow="Our Products"
            title={<>Healthcare solutions designed for <span className="text-gradient">better care</span></>}
            subtitle="From medical equipment to monitoring and surgical support, explore trusted medical technology for modern healthcare environments."
          />
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="container">
          {categoryOptions.length > 1 && (
            <div className="mb-8 flex flex-wrap justify-center gap-2">
              {categoryOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCategory(value)}
                  className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                    category === value ? "bg-primary text-white shadow-glow" : "border border-neutral-200 text-neutral-600 hover:border-primary hover:text-primary"
                  }`}
                >
                  {value === "all" ? "All" : productCategoryLabel(value)}
                </button>
              ))}
            </div>
          )}

          {loading && <p className="py-12 text-center text-sm text-neutral-500">Loading products...</p>}
          {error && <p className="rounded-2xl bg-destructive/10 p-5 text-center text-sm text-destructive">{error}</p>}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 text-center">
              <PackageSearch className="mx-auto h-8 w-8 text-neutral-300" />
              <h2 className="mt-4 font-syne text-2xl font-bold text-neutral-900">No products are currently available</h2>
              <p className="mt-2 text-sm text-neutral-500">Please check back later.</p>
            </div>
          )}

          {featured && (
            <div className="mb-10 grid overflow-hidden rounded-3xl border border-neutral-100 bg-neutral-900 shadow-elegant lg:grid-cols-2">
              <div className="min-h-64 bg-neutral-800">
                {productImageUrl(featured.image_path) && (
                  <img src={productImageUrl(featured.image_path) || ""} alt={featured.name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex flex-col justify-center p-7 text-white md:p-10">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Featured product</span>
                <h2 className="mt-4 font-syne text-3xl font-bold md:text-4xl">{featured.name}</h2>
                <p className="mt-4 text-sm leading-7 text-white/75">{featured.short_description || featured.description || "Premium healthcare equipment for dependable clinical performance."}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-white/60">
                  <span>{productCategoryLabel(featured.category)}</span>
                  {featured.price && <span>• {featured.price}</span>}
                </div>
                <Link to={`/products/${featured.slug}`} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-white transition-colors">
                  View details <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <article key={product.id} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-elegant">
                <div className="aspect-[4/3] bg-neutral-100">
                  {productImageUrl(product.image_path) ? (
                    <img src={productImageUrl(product.image_path) || ""} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 via-white to-accent/10 text-xl font-syne font-bold text-primary/80">
                      {product.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-accent-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                      {productCategoryLabel(product.category)}
                    </span>
                    {product.price && <span className="text-sm font-semibold text-neutral-900">{product.price}</span>}
                  </div>
                  <h3 className="mt-4 font-syne text-2xl font-bold text-neutral-900">{product.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-neutral-600">{product.short_description || product.description || "Premium medical equipment for responsive, reliable care."}</p>
                  <Link to={`/products/${product.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                    Learn more <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
