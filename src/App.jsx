import { useEffect, useState } from 'react';
import Home from './assets/pages/Home';
import Favorites from './assets/pages/Favorites';

function App() {
  const [route, setRoute] = useState(window.location.hash || '#home');

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash || '#home');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const isFavoritesPage = route === '#favoris';

  return (
    <div className="app-shell">
      <nav className="top-nav d-flex align-items-center justify-content-between">
        <a href="#home" className="brand">MET Gallery</a>
        <div className="nav-actions d-flex align-items-center">
          <a href="#favoris" className="nav-link-btn">
            <span className="fav-icon">♥</span> Favoris
          </a>
        </div>
      </nav>

      {isFavoritesPage ? <Favorites /> : <Home />}
    </div>
  );
}

export default App;
