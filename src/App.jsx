import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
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
const BrandDetailPage = lazy(() =>
  import("./pages/BrandDetailPage.jsx").then((m) => ({ default: m.BrandDetailPage }))
);
const CategoryDetailPage = lazy(() =>
  import("./pages/CategoryDetailPage.jsx").then((m) => ({ default: m.CategoryDetailPage }))
);
const TopicLandingPage = lazy(() =>
  import("./pages/TopicLandingPage.jsx").then((m) => ({ default: m.TopicLandingPage }))
);
const KnowledgePage = lazy(() =>
  import("./pages/KnowledgePage.jsx").then((m) => ({ default: m.KnowledgePage }))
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
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage.jsx").then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center text-sm font-medium text-stone-500">
      Loading...
    </div>
  );
}

const ROUTE_DEFS = [
  ["/", <HomePage />],
  ["/about", <AboutPage />],
  ["/brands", <BrandsPage />],
  ["/brands/:slug", <BrandDetailPage />],
  ["/categories", <CategoryDetailPage />],
  ["/categories/:slug", <CategoryDetailPage />],
  ["/products", <ProductsPage />],
  ["/product", <ProductDetailPage />],
  ["/product/:id", <ProductDetailPage />],
  ["/industries", <TopicLandingPage group="industries" />],
  ["/industries/:slug", <TopicLandingPage group="industries" />],
  ["/solutions", <TopicLandingPage group="solutions" />],
  ["/solutions/:slug", <TopicLandingPage group="solutions" />],
  ["/sourcing", <TopicLandingPage group="sourcing" />],
  ["/sourcing/:slug", <TopicLandingPage group="sourcing" />],
  ["/knowledge", <KnowledgePage />],
  ["/knowledge/:slug", <KnowledgePage />],
  ["/contact", <ContactPage />],
];

const rawBase =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
const routerBase = rawBase !== "/" ? rawBase.replace(/\/+$/, "") : undefined;

export function App() {
  return (
    <BrowserRouter basename={routerBase}>
      <LanguageProvider>
        <BoqProvider>
          <SiteLayout>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {ROUTE_DEFS.map(([path, element]) => (
                  <React.Fragment key={path}>
                    <Route path={path} element={element} />
                    <Route
                      path={path === "/" ? "/ar" : `/ar${path}`}
                      element={element}
                    />
                  </React.Fragment>
                ))}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </SiteLayout>
        </BoqProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
