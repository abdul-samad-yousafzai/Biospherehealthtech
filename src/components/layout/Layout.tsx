import { Outlet, ScrollRestoration } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useRouteSeo } from "@/lib/seo";

/** Shared layout: Navbar + routed page + Footer. */
const Layout = () => {
  useRouteSeo();

  return (
    <div className="min-h-screen bg-background overflow-x-clip flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
};

export default Layout;
