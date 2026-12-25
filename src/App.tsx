import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import WhyUsPage from "./pages/WhyUsPage";
import TeamPage from "./pages/TeamPage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedAdminRoute } from "@/components/auth/ProtectedAdminRoute";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminPlaceholderPage from "./pages/admin/AdminPlaceholderPage";
import AdminJobsPage from "./pages/admin/AdminJobsPage";
import AdminApplicationsPage from "./pages/admin/AdminApplicationsPage";
import AdminGalleryPage from "./pages/admin/AdminGalleryPage";
import AdminTeamPage from "./pages/admin/AdminTeamPage";
import AdminNewsPage from "./pages/admin/AdminNewsPage";
import CareersPage from "./pages/CareersPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import JobApplicationPage from "./pages/JobApplicationPage";
import GalleryPage from "./pages/GalleryPage";
import NewsPage from "./pages/NewsPage";
import NewsDetailPage from "./pages/NewsDetailPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import AdminSiteContentPage from "./pages/admin/AdminSiteContentPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  { path: "/admin/login", element: <AdminLoginPage /> },
  {
    element: <ProtectedAdminRoute />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: "jobs", element: <AdminJobsPage /> },
          { path: "products", element: <AdminProductsPage /> },
          { path: "categories", element: <AdminCategoriesPage /> },
          { path: "applications", element: <AdminApplicationsPage /> },
          { path: "gallery", element: <AdminGalleryPage /> },
          { path: "team", element: <AdminTeamPage /> },
          { path: "news", element: <AdminNewsPage /> },
          { path: "news-events", element: <AdminNewsPage /> },
          { path: "site-content", element: <AdminSiteContentPage /> },
          { path: "settings", element: <AdminPlaceholderPage /> },
        ],
      },
    ],
  },
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/services", element: <ServicesPage /> },
      { path: "/why-us", element: <WhyUsPage /> },
      { path: "/team", element: <TeamPage /> },
      { path: "/contact", element: <ContactPage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/products", element: <ProductsPage /> },
      { path: "/products/:slug", element: <ProductDetailPage /> },
      { path: "/privacy-policy", element: <PrivacyPolicyPage /> },
      { path: "/news", element: <NewsPage /> },
      { path: "/news/:slug", element: <NewsDetailPage /> },
      { path: "/careers", element: <CareersPage /> },
      { path: "/careers/:jobId", element: <JobDetailsPage /> },
      { path: "/careers/:jobId/apply", element: <JobApplicationPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <RouterProvider router={router} />
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
