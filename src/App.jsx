import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout } from "./components/Layout.jsx";
import { BoqProvider } from "./context/BoqContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import { HomePage } from "./pages/HomePage.jsx";

const AboutPage = lazy(() =>
  import("./pages/AboutPage.jsx").then((m) => ({ default: m.AboutPage }))
);
const BrandsPage = lazy(() =>
  import("./pages/BrandsPage.jsx").then((m) => ({ default: m.BrandsPage }))
);
const ContactPage = lazy(() =>
  import("./pages/ContactPage.jsx").then((m) => ({ default: m.ContactPage }))
);
const ProductsPage = lazy(() =>
  import("./pages/ProductsPage.jsx").then((m) => ({ default: m.ProductsPage }))
);
const ProductDetailPage = lazy(() =>
  import("./pages/ProductDetailPage.jsx").then((m) => ({ default: m.ProductDetailPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm font-medium text-stone-500">
      Loading...
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <BoqProvider>
          <SiteLayout>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/brands" element={<BrandsPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/product" element={<ProductDetailPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </SiteLayout>
        </BoqProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
