// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  if (!anchor) return;

  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const href = this.getAttribute("href");

    // Validate href format to prevent XSS
    if (
      typeof href === "string" &&
      href.startsWith("#") &&
      /^#[a-zA-Z0-9_-]+$/.test(href)
    ) {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (typeof href === "string" && !href.startsWith("javascript:")) {
      window.location.href = href;
    }
  });
});

// Adjust Padding Below Header for Main Content
// Removed: The dynamic padding caused a white gap above the hero background.
// padding-top for fixed header is now handled in CSS (.hero { padding-top:...})
const adjustContentPadding = () => {
  // No-op
};

// Run on load and resize
window.addEventListener("load", adjustContentPadding);
window.addEventListener("resize", adjustContentPadding);

// Blur Effect on Scroll
const blurContainer = document.querySelector(".blur-container");
if (blurContainer) {
  let ticking = false;

  const handleBlurScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        try {
          const scrollY = window.scrollY;
          const isMobile = window.innerWidth <= 768;
          const maxBlur = isMobile ? 5 : 10;
          const divisor = isMobile ? 100 : 50;
          const blurValue = Math.min(scrollY / divisor, maxBlur);

          blurContainer.style.backdropFilter = `blur(${blurValue}px)`;
          blurContainer.style.webkitBackdropFilter = `blur(${blurValue}px)`;
        } catch (error) {
          console.warn("Error applying blur effect:", error);
        }
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener("scroll", handleBlurScroll, { passive: true });
}

// Page-Specific Logic
const currentPage = window.location.pathname;

// Constants for better maintainability
const CONFIG = {
  PRODUCT_CARD_WIDTH: 210,
  TOTAL_PRODUCTS: 8,
  SCROLL_SPEED: 1,
  AUTO_SCROLL_DELAY: 2000,
  TRANSITION_DURATION: 300,
};

// Products carousel is now initialized correctly inside initializeApp()
// Note: manual arrows are hidden via CSS or inside the init function.

// Initialize infinite scroll for products (matching Brands logic)
function initializeProductsCarousel() {
  const productsWrapper = document.querySelector(".products-wrapper");
  const productsContainer = document.querySelector(".products-container");

  if (!productsWrapper || !productsContainer) {
    console.warn("Products carousel elements not found");
    return;
  }

  try {
    const productItems = Array.from(productsWrapper.children);
    if (productItems.length === 0) {
      console.warn("No product items found");
      return;
    }

    // Clone items for seamless loop
    productItems.forEach((item) => {
      const clone = item.cloneNode(true);
      productsWrapper.appendChild(clone);
    });

    // Add touch event handlers with proper options
    const handleTouchStart = () => {
      productsWrapper.style.animationPlayState = "paused";
    };

    const handleTouchEnd = () => {
      productsWrapper.style.animationPlayState = "running";
    };

    productsWrapper.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    productsWrapper.addEventListener("touchend", handleTouchEnd, {
      passive: true,
    });

    // Hide manual scroll arrows since we are auto-scrolling
    const arrows = document.querySelectorAll(".scroll-arrow");
    arrows.forEach((arrow) => (arrow.style.display = "none"));

    // Return cleanup function
    return () => {
      productsWrapper.removeEventListener("touchstart", handleTouchStart);
      productsWrapper.removeEventListener("touchend", handleTouchEnd);
    };
  } catch (error) {
    console.warn("Error initializing product carousel:", error);
  }
}

// Index.html: Fade out hero text on scroll
const aboutText = document.querySelector(".about-text");
if (aboutText) {
  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    const handleScroll = () => {
      try {
        const scrollY = window.scrollY;
        const heroHeight = heroSection.offsetHeight;
        
        // Start fading earlier for a smoother effect
        const triggerPoint = heroHeight * 0.1; 

        if (scrollY > triggerPoint) {
          // Calculate how far past the trigger point we are
          const progress = (scrollY - triggerPoint) / (heroHeight * 0.6);
          
          // Clamp values so it doesn't go below 0 or beyond limits
          const opacity = Math.max(0, 1 - progress);
          const translateY = Math.min(progress * 40, 40); // Move down up to 40px
          const scale = Math.max(0.9, 1 - progress * 0.1); // Shrink slightly

          aboutText.style.opacity = opacity;
          aboutText.style.transform = `translateY(${translateY}px) scale(${scale})`;
          
          if (opacity <= 0) {
              aboutText.classList.add("hidden");
          } else {
              aboutText.classList.remove("hidden");
          }
        } else {
          // When at the top (before trigger point), ensure it's fully visible
          aboutText.style.opacity = 1;
          aboutText.style.transform = "translateY(0) scale(1)";
          aboutText.classList.remove("hidden");
        }
      } catch (error) {
        console.warn("Error handling hero text animation:", error);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once on load to set initial state
    handleScroll();
  }
}

// Initial Hero Text visibility is handled by CSS keyframes (.about-line: fadeUp)
// Scroll transform opacity changes are handled by handleScroll() above.

// Map Fallback Function with improved error handling
const initializeMapFallback = () => {
  const mapIframe = document.querySelector(".map-embed");
  const fallbackLink = document.querySelector(".map-fallback-link");

  if (!mapIframe || !fallbackLink) {
    console.warn("Map elements not found, skipping fallback initialization");
    return;
  }

  let timeoutId = null;
  let isLoaded = false;

  const showFallback = () => {
    if (isLoaded) return;
    mapIframe.style.display = "none";
    fallbackLink.style.display = "block";
    isLoaded = true;
  };

  const hideFallback = () => {
    isLoaded = true;
    fallbackLink.style.display = "none";
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  // Add error handling for iframe
  mapIframe.addEventListener("error", showFallback);
  mapIframe.addEventListener("load", hideFallback);

  // Timeout check in case iframe doesn't trigger events
  timeoutId = setTimeout(() => {
    if (
      !isLoaded &&
      (mapIframe.style.display === "none" || mapIframe.offsetHeight === 0)
    ) {
      showFallback();
    }
  }, 5000);

  // Cleanup function for potential memory leaks
  return () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    mapIframe.removeEventListener("error", showFallback);
    mapIframe.removeEventListener("load", hideFallback);
  };
};

// Initialize all components when DOM is ready
const initializeApp = () => {
  try {
    // Initialize components that don't depend on page content
    adjustContentPadding();

    // Initialize page-specific components
    if (
      currentPage.includes("index.html") ||
      currentPage === "/" ||
      currentPage === ""
    ) {
      // Index page specific initialization
      setTimeout(() => {
        initializeProductsCarousel();
      }, 500); // Give API time to inject DOM elements before wrapping them
    }

    // Initialize shared components
    const mapCleanup = initializeMapFallback();
    const brandsCleanup = initializeBrandsCarousel();

    // Store cleanup functions for potential future use
    window.appCleanup = () => {
      if (mapCleanup) mapCleanup();
      if (brandsCleanup) brandsCleanup();
    };
  } catch (error) {
    console.error("Error initializing application:", error);
  }
};

// NOTE: initializeApp() is called at the bottom of this file,
// AFTER all const functions are defined (to avoid TDZ crashes).

// Handle page visibility changes for performance
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    // Page is hidden, pause animations
  } else {
    // Page is visible, resume animations
  }
});

// Brands Carousel (applies to index.html and about.html) - Improved version
const initializeBrandsCarousel = () => {
  const brandsWrapper = document.querySelector(".brands-wrapper");
  const brandsContainer = document.querySelector(".brands-container");

  if (!brandsWrapper || !brandsContainer) {
    console.warn("Brands carousel elements not found");
    return;
  }

  try {
    const brandItems = Array.from(brandsWrapper.children);
    if (brandItems.length === 0) {
      console.warn("No brand items found");
      return;
    }

    // Clone items for seamless loop
    brandItems.forEach((item) => {
      const clone = item.cloneNode(true);
      brandsWrapper.appendChild(clone);
    });

    // Add touch event handlers with proper options
    const handleTouchStart = () => {
      brandsWrapper.style.animationPlayState = "paused";
    };

    const handleTouchEnd = () => {
      brandsWrapper.style.animationPlayState = "running";
    };

    brandsWrapper.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    brandsWrapper.addEventListener("touchend", handleTouchEnd, {
      passive: true,
    });

    // Return cleanup function
    return () => {
      brandsWrapper.removeEventListener("touchstart", handleTouchStart);
      brandsWrapper.removeEventListener("touchend", handleTouchEnd);
    };
  } catch (error) {
    console.warn("Error initializing brands carousel:", error);
  }
};

// Products carousel setup exists above as `initializeProductsCarousel()`
// (Detailed implementation kept to avoid duplicate declarations.)

// -----------------------------------------------------
// Products Page Specific Functionality
// -----------------------------------------------------

// Product Filtering
const initProductFilters = () => {
  const filterPills = document.querySelectorAll(".filter-pill");
  const productCards = document.querySelectorAll(".premium-product-card");

  if (!filterPills.length || !productCards.length) return;

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      // Update active pill
      filterPills.forEach((p) => {
        p.classList.remove("active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");

      const selectedCategory = pill.textContent.trim();

      // Filter products using a CSS class (avoids !important inline-style conflicts)
      productCards.forEach((card) => {
        const cardCategory = card.getAttribute("data-category");
        const isMatch =
          selectedCategory === "All Products" ||
          cardCategory === selectedCategory;
        card.classList.toggle("card-hidden", !isMatch);
      });
    });
  });
};

// "View Details" — opens WhatsApp with pre-filled product inquiry
const initViewDetailsButtons = () => {
  const actionButtons = document.querySelectorAll(".product-action-btn");
  if (!actionButtons.length) return;

  actionButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      const productCard = e.target.closest(".premium-product-card");
      if (productCard) {
        const productName = productCard.querySelector("h3").textContent.trim();
        const encodedName = encodeURIComponent(productName);
        window.open(
          `https://wa.me/971558652898?text=Hi%2C%20I%20would%20like%20to%20inquire%20about%3A%20${encodedName}`,
          "_blank",
        );
      }
    });
  });
};

// Initialize products page if filter pills are present
const initProductsPage = () => {
  if (document.querySelector(".cat-filters")) {
    initProductFilters();
    initViewDetailsButtons();
  }
};

// -------------------------------------------------------
// MAIN ENTRY POINT - All const functions are defined above,
// so it's safe to call initializeApp() and initProductsPage() here.
// -------------------------------------------------------
const initFloatingMenu = () => {
  const nav = document.querySelector('nav');
  const navLinks = document.querySelector('.nav-links');
  
  if (nav && navLinks) {
    // We only want this on mobile properly, but CSS will hide/show appropriately.
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'floating-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle mobile menu');
    toggleBtn.innerHTML = '<span>Menu</span> <div class="hamburger"></div>';
    
    // Add it to the body or nav
    nav.appendChild(toggleBtn);

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent document click from instantly closing
      toggleBtn.classList.toggle('active');
      navLinks.classList.toggle('expanded');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggleBtn.classList.remove('active');
        navLinks.classList.remove('expanded');
      });
    });

    // Close menu when clicking anywhere else on the document
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && navLinks.classList.contains('expanded')) {
        toggleBtn.classList.remove('active');
        navLinks.classList.remove('expanded');
      }
    });
  }
};

const runApp = () => {
  initFloatingMenu();
  initializeApp();
  // Note: initProductsPage() is intentionally excluded here. 
  // It's called dynamically by the inline script in products.html AFTER the API returns data.
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runApp);
} else {
  runApp();
}
