import { useEffect, useState } from 'react';
import { getArtworkById } from '../services/api';
import ArtworkCard from '../components/ArtworkCard';

function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const loadFavorites = async () => {
    setIsLoading(true);
    setError('');
    try {
      const raw = localStorage.getItem('met-favorites');
      const ids = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(ids) || ids.length === 0) {
        setFavorites([]);
        return;
      }

      const settled = await Promise.allSettled(ids.map((id) => getArtworkById(id)));
      const artworks = settled
        .filter((item) => item.status === 'fulfilled')
        .map((item) => item.value)
        .filter((artwork) => artwork.primaryImageSmall || artwork.primaryImage);
      setFavorites(artworks);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des favoris');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFavorites();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const removeFavorite = (event, objectId) => {
    event.stopPropagation();
    event.preventDefault();
    try {
      const raw = localStorage.getItem('met-favorites');
      const ids = raw ? JSON.parse(raw) : [];
      const nextIds = (Array.isArray(ids) ? ids : []).filter((id) => id !== objectId);
      localStorage.setItem('met-favorites', JSON.stringify(nextIds));
      setFavorites((prev) => prev.filter((item) => item.objectID !== objectId));
    } catch {
      // noop
    }
  };

  const openArtwork = (artwork) => {
    const url = artwork.objectURL || `https://www.metmuseum.org/art/collection/search/${artwork.objectID}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="home-hero container">
      <h1 className="hero-title">Mes Favoris</h1>
      <p className="hero-subtitle">Retrouvez ici toutes les oeuvres ajoutees en favoris.</p>

      {error && <p className="status-error">{error}</p>}
      {isLoading && <p className="status-info">Chargement des favoris...</p>}
      {!error && !isLoading && favorites.length === 0 && (
        <p className="status-info">Aucun favori pour le moment.</p>
      )}

      <section className="results-grid">
        {favorites.map((artwork) => (
          <ArtworkCard
            key={artwork.objectID}
            artwork={artwork}
            isFavorite
            onToggleFavorite={removeFavorite}
            onOpen={openArtwork}
            favoriteLabel="Retirer des favoris"
          />
        ))}
      </section>
    </main>
  );
}

export default Favorites;
