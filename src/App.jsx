import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Favorites from './pages/Favorites';
import ArtworkDetail from './pages/ArtworkDetail';

function App() {
  const [route, setRoute] = useState(window.location.hash || '#home');

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash || '#home');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const isFavoritesPage = route === '#favoris';
  const isArtworkPage = route.startsWith('#artwork/');
  const artworkId = isArtworkPage ? route.replace('#artwork/', '') : '';

  return (
    <div className="app-shell">
      <nav className="top-nav d-flex align-items-center justify-content-between">
        <a href="#home" className="brand">MET Gallery</a>
        <div className="nav-actions d-flex align-items-center">
          <a href="#favoris" className="nav-link-btn">
            <i className="bi bi-heart-fill fav-icon" aria-hidden="true" /> Favoris
          </a>
        </div>
      </nav>

      {isArtworkPage ? (
        <ArtworkDetail objectId={artworkId} />
      ) : isFavoritesPage ? (
        <Favorites />
      ) : (
        <Home />
      )}
    </div>
  );
}

export default App;
