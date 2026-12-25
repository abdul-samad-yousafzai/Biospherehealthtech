import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { ProductCategories } from "@/components/sections/ProductCategories";

const Home = () => (
  <>
    <Hero />
    <FeaturedProducts />
    <ProductCategories />
    <About />
  </>
);
export default Home;
