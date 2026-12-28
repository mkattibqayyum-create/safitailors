/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AtelierProvider, useAtelier } from './context/AtelierContext';
import { StorefrontHome } from './components/storefront/StorefrontHome';
import { DesignSelectionView } from './components/storefront/DesignSelectionView';
import { CartDrawer } from './components/storefront/CartDrawer';
import { CustomOrderModal } from './components/storefront/CustomOrderModal';
import { OrderTrackingView } from './components/storefront/OrderTrackingView';
import { AiConciergeDrawer } from './components/storefront/AiConciergeDrawer';
import { WorkshopAdminShell } from './components/admin/WorkshopAdminShell';
import { useDesignOrderStore } from './store/useDesignOrderStore';
import {
  categoryNameToSlug,
  countCartUnits,
  resolveCategorySlugFromPath,
} from './utils/designCatalog';

type AppView = 'storefront' | 'designs' | 'tracking' | 'workshop';

function SaifiTailorsApp() {
  const { categories } = useAtelier();
  const { cart, selectCategory } = useDesignOrderStore();
  const knownSlugs = categories.map((c) => c.slug || categoryNameToSlug(c.name));

  const [view, setView] = useState<AppView>(() => {
    const matched = resolveCategorySlugFromPath(
      window.location.pathname,
      ['shalwar-qameez', 'waistcoat', 'pent-coat', 'sherwani', 'dress-shirt']
    );
    return matched ? 'designs' : 'storefront';
  });
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(() => {
    return (
      resolveCategorySlugFromPath(
        window.location.pathname,
        ['shalwar-qameez', 'waistcoat', 'pent-coat', 'sherwani', 'dress-shirt']
      ) || 'shalwar-qameez'
    );
  });
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderModalCategory, setOrderModalCategory] = useState<string | undefined>(undefined);
  const [cartOpen, setCartOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeOrderId, setConciergeOrderId] = useState<string | undefined>(undefined);
  const [trackingQuery, setTrackingQuery] = useState('');

  useEffect(() => {
    const handlePopState = () => {
      const matched = resolveCategorySlugFromPath(window.location.pathname, knownSlugs);
      if (matched) {
        const cat = categories.find((c) => (c.slug || categoryNameToSlug(c.name)) === matched);
        setActiveCategorySlug(matched);
        selectCategory(matched, cat?.name ?? matched);
        setView('designs');
      } else if (window.location.pathname === '/' || window.location.pathname === '') {
        setView('storefront');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [categories, knownSlugs, selectCategory]);

  const navigateToStorefront = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (slug: string, name: string) => {
    selectCategory(slug, name);
    setActiveCategorySlug(slug);
    const targetPath = `/designs/${slug}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setView('designs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenOrderBuilder = (categoryName?: string) => {
    setOrderModalCategory(categoryName);
    setOrderModalOpen(true);
  };

  const handleTrackOrder = (orderId: string) => {
    setOrderModalOpen(false);
    setCartOpen(false);
    setTrackingQuery(orderId);
    setView('tracking');
  };

  const handleOpenConcierge = (prefillOrderId?: string) => {
    setConciergeOrderId(prefillOrderId);
    setConciergeOpen(true);
  };

  const cartCount = countCartUnits(cart);

  return (
    <>
      {view === 'storefront' && (
        <StorefrontHome
          onOpenOrderBuilder={handleOpenOrderBuilder}
          onSelectCategory={handleSelectCategory}
          onOpenCart={() => setCartOpen(true)}
          cartCount={cartCount}
          onOpenTracking={() => setView('tracking')}
          onOpenConcierge={() => handleOpenConcierge()}
          onOpenWorkshop={() => setView('workshop')}
        />
      )}

      {view === 'designs' && (
        <DesignSelectionView
          categorySlug={activeCategorySlug}
          onSelectCategory={handleSelectCategory}
          onBackToStorefront={navigateToStorefront}
          onOpenCart={() => setCartOpen(true)}
          onOpenTracking={() => setView('tracking')}
        />
      )}

      {view === 'tracking' && (
        <OrderTrackingView
          initialQuery={trackingQuery}
          onBack={navigateToStorefront}
          onOpenConcierge={handleOpenConcierge}
        />
      )}

      {view === 'workshop' && (
        <WorkshopAdminShell onBackToStorefront={navigateToStorefront} />
      )}

      {orderModalOpen && (
        <CustomOrderModal
          initialCategory={orderModalCategory}
          onClose={() => setOrderModalOpen(false)}
          onTrackOrder={handleTrackOrder}
          onAddedToCart={() => {
            setOrderModalOpen(false);
            setCartOpen(true);
          }}
        />
      )}

      {cartOpen && (
        <CartDrawer
          onClose={() => setCartOpen(false)}
          onTrackOrder={handleTrackOrder}
        />
      )}

      {conciergeOpen && (
        <AiConciergeDrawer
          prefillOrderId={conciergeOrderId}
          onClose={() => setConciergeOpen(false)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AtelierProvider>
        <SaifiTailorsApp />
      </AtelierProvider>
    </ErrorBoundary>
  );
}
