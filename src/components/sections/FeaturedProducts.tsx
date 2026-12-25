import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { COMPANY } from "@/constants/data";
import {
  getProducts,
  productImageUrl,
  selectFeaturedProducts,
  type Product,
} from "@/lib/products";
import { Button } from "@/components/ui/button";

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getProducts(true)
      .then((publishedProducts) => setProducts(selectFeaturedProducts(publishedProducts)))
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Unable to load featured products.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateScrollButtons = () => {
      setCanScrollLeft(track.scrollLeft > 1);
      setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
    };

    updateScrollButtons();
    track.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      track.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [products]);

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="featured-products-heading" className="bg-white py-20 md:py-28">
      <div className="container">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our Products</p>
            <h2 id="featured-products-heading" className="font-syne text-4xl font-bold text-neutral-900 md:text-5xl">
              Featured Products
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Scroll to previous products"
              disabled={!canScrollLeft}
              onClick={() => scroll(-1)}
            >
              <ArrowLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Scroll to next products"
              disabled={!canScrollRight}
              onClick={() => scroll(1)}
            >
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        {loading && (
          <div
            className="featured-products-track"
            role="status"
            aria-label="Loading featured products"
            aria-busy="true"
          >
            <span className="sr-only">Loading featured products...</span>
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="min-w-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft"
              >
                <div className="aspect-[4/3] bg-neutral-100" />
                <div className="min-h-56 space-y-3 p-5">
                  <div className="h-6 w-3/4 rounded bg-neutral-100" />
                  <div className="h-12 rounded bg-neutral-100" />
                  <div className="h-5 w-1/2 rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && <p role="alert" className="rounded-2xl bg-destructive/10 p-5 text-center text-sm text-destructive">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <p className="py-8 text-center text-sm text-neutral-500">No products are currently available.</p>
        )}

        {!loading && !error && products.length > 0 && (
          <div
            ref={trackRef}
            className="featured-products-track"
            role="region"
            aria-label="Featured products carousel"
            tabIndex={0}
          >
            {products.map((product) => {
              const imageUrl = productImageUrl(product.image_path);
              const whatsappUrl = new URL(COMPANY.whatsappHref);
              whatsappUrl.searchParams.set(
                "text",
                `Hello, I want to enquire about ${product.name}.`,
              );
              const description = product.short_description?.trim()
                || product.description?.trim().slice(0, 160)
                || "";

              return (
                <article
                  key={product.id}
                  className="min-w-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-soft"
                >
                  <div className="aspect-[4/3] bg-neutral-100">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-5 text-center font-syne text-lg font-bold text-neutral-500">
                        {product.name}
                      </div>
                    )}
                  </div>
                  <div className="flex min-h-56 flex-col p-5">
                    <h3 className="font-syne text-xl font-bold text-neutral-900">{product.name}</h3>
                    {description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-600">
                        {description}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
                      <Link
                        to={`/products/${product.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        View Details <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                      <a
                        href={whatsappUrl.toString()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-accent transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Enquire Now
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-10 text-center">
          <Button asChild className="rounded-full bg-gradient-brand px-7 text-white shadow-glow hover:shadow-glow-accent">
            <Link to="/products">View All Products</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
