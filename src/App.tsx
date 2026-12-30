import { Suspense, lazy, useCallback, useState } from 'react';
import { useRoute } from './lib/router';
import { loadMyWishes, removeMyWish, saveMyWish, type SavedWishEntry } from './lib/myWishes';
import { HomePage } from './components/HomePage';
import { MyWishesDrawer } from './components/MyWishesDrawer';

const CreatePage = lazy(() =>
  import('./components/CreatePage').then((mod) => ({ default: mod.CreatePage }))
);
const ViewPage = lazy(() =>
  import('./components/ViewPage').then((mod) => ({ default: mod.ViewPage }))
);

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="pulse-dot" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}

export function App() {
  const { route, navigate } = useRoute();
  const [myWishes, setMyWishes] = useState<SavedWishEntry[]>(() => loadMyWishes());
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleWishSaved = useCallback((entry: SavedWishEntry) => {
    setMyWishes(saveMyWish(entry));
  }, []);

  const handleWishRemoved = useCallback((slug: string) => {
    setMyWishes(removeMyWish(slug));
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <>
      {route.page === 'home' && (
        <HomePage
          onMakeWish={() => navigate('/create')}
          myWishesCount={myWishes.length}
          onOpenMyWishes={openDrawer}
        />
      )}

      {route.page === 'create' && (
        <Suspense fallback={<RouteFallback />}>
          <CreatePage
            initialName={route.prefillName}
            onNavigate={navigate}
            onWishSaved={handleWishSaved}
            myWishesCount={myWishes.length}
            onOpenMyWishes={openDrawer}
          />
        </Suspense>
      )}

      {route.page === 'view' && (
        <Suspense fallback={<RouteFallback />}>
          <ViewPage
            slug={route.slug}
            onNavigate={navigate}
            myWishesCount={myWishes.length}
            onOpenMyWishes={openDrawer}
          />
        </Suspense>
      )}

      <MyWishesDrawer
        open={drawerOpen}
        wishes={myWishes}
        onClose={closeDrawer}
        onNavigate={(to) => {
          closeDrawer();
          navigate(to);
        }}
        onRemove={handleWishRemoved}
      />
    </>
  );
}
