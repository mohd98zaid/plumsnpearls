import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SiteLayout } from "./components/Layout.jsx";
import { BoqProvider } from "./context/BoqContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { AboutPage } from "./pages/AboutPage.jsx";
import { BrandsPage } from "./pages/BrandsPage.jsx";
import { BrandDetailPage } from "./pages/BrandDetailPage.jsx";
import { CategoryDetailPage } from "./pages/CategoryDetailPage.jsx";
import { TopicLandingPage } from "./pages/TopicLandingPage.jsx";
import { KnowledgePage } from "./pages/KnowledgePage.jsx";
import { ContactPage } from "./pages/ContactPage.jsx";
import { TermsPage } from "./pages/TermsPage.jsx";
import { ProductsPage } from "./pages/ProductsPage.jsx";
import { ProductDetailPage } from "./pages/ProductDetailPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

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
  ["/terms", <TermsPage />],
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
          </SiteLayout>
        </BoqProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
