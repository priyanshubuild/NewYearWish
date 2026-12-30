import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useRoute } from './lib/router';
import { loadMyWishes, removeMyWish, saveMyWish, type SavedWishEntry } from './lib/myWishes';
import { HomePage } from './components/HomePage';
import { MyWishesDrawer } from './components/MyWishesDrawer';

const CreateWishModal = lazy(() =>
  import('./components/CreateWishModal').then((mod) => ({ default: mod.CreateWishModal }))
);
const ViewPage = lazy(() =>
  import('./components/ViewPage').then((mod) => ({ default: mod.ViewPage }))
);

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span>Loading…</span>
    </div>
  );
}

export function App() {
  const { route, navigate } = useRoute();
  const [myWishes, setMyWishes] = useState<SavedWishEntry[]>(() => loadMyWishes());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [prefillName, setPrefillName] = useState('');

  // Open the pop-up automatically if someone lands on /create or /create?to=Name
  useEffect(() => {
    if (route.page === 'create') {
      setPrefillName(route.prefillName || '');
      setWishModalOpen(true);
      navigate('/', true);
    }
  }, [route, navigate]);

  const handleOpenWishModal = useCallback((initial = '') => {
    setPrefillName(initial);
    setWishModalOpen(true);
  }, []);

  const handleCloseWishModal = useCallback(() => {
    setWishModalOpen(false);
  }, []);

  const handleWishSaved = useCallback((entry: SavedWishEntry) => {
    setMyWishes(saveMyWish(entry));
  }, []);

  const handleWishRemoved = useCallback((slug: string) => {
    setMyWishes(removeMyWish(slug));
  }, []);

  return (
    <>
      {route.page === 'view' ? (
        <Suspense fallback={<RouteFallback />}>
          <ViewPage
            slug={route.slug}
            onHome={() => navigate('/')}
            onWishBack={(name) => {
              navigate('/');
              handleOpenWishModal(name);
            }}
            myWishesCount={myWishes.length}
            onOpenMyWishes={() => setDrawerOpen(true)}
          />
        </Suspense>
      ) : (
        <HomePage
          onMakeWish={() => handleOpenWishModal('')}
          myWishesCount={myWishes.length}
          onOpenMyWishes={() => setDrawerOpen(true)}
        />
      )}

      {wishModalOpen && (
        <Suspense fallback={null}>
          <CreateWishModal
            open={wishModalOpen}
            initialName={prefillName}
            onClose={handleCloseWishModal}
            onWishSaved={handleWishSaved}
            onOpenWish={(url) => navigate(url)}
          />
        </Suspense>
      )}

      <MyWishesDrawer
        open={drawerOpen}
        wishes={myWishes}
        onClose={() => setDrawerOpen(false)}
        onNavigate={(to) => {
          setDrawerOpen(false);
          if (to === '/create') {
            handleOpenWishModal('');
          } else {
            navigate(to);
          }
        }}
        onRemove={handleWishRemoved}
      />
    </>
  );
}
