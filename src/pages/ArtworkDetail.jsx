import { useEffect, useMemo, useState } from 'react';
import { getArtworkById } from '../services/api';

const normalizeArtist = (name) => {
  if (!name) return 'Inconnu';
  return name.trim().toLowerCase() === 'unknown' ? 'Inconnu' : name;
};

function ArtworkDetail({ objectId }) {
  const [artwork, setArtwork] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!objectId) return;
      setIsLoading(true);
      setError('');
      try {
        const data = await getArtworkById(objectId);
        setArtwork(data);
        setSelectedImage(data.primaryImage || data.primaryImageSmall || '');
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [objectId]);

  const gallery = useMemo(() => {
    if (!artwork) return [];
    const images = [artwork.primaryImage, artwork.primaryImageSmall, ...(artwork.additionalImages || [])]
      .filter(Boolean);
    return [...new Set(images)];
  }, [artwork]);

  return (
    <main className="home-hero container">
      <a href="#home" className="nav-link-btn">← Retour à la recherche</a>

      {error && <p className="status-error">{error}</p>}
      {isLoading && <p className="status-info">Chargement de la fiche...</p>}

      {artwork && (
        <section className="detail-layout">
          <div>
            {selectedImage && <img src={selectedImage} alt={artwork.title} className="detail-main-image" />}
            {gallery.length > 1 && (
              <div className="detail-thumbs">
                {gallery.map((img) => (
                  <button key={img} type="button" className="detail-thumb-btn" onClick={() => setSelectedImage(img)}>
                    <img src={img} alt="miniature" className="detail-thumb" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="detail-info">
            <h1 className="hero-title detail-title">{artwork.title || 'Sans titre'}</h1>
            <p><strong>Artiste:</strong> {normalizeArtist(artwork.artistDisplayName)}</p>
            <p><strong>Date:</strong> {artwork.objectDate || 'Inconnue'}</p>
            <p><strong>Nationalité:</strong> {artwork.artistNationality || 'Non renseignée'}</p>
            <p><strong>Département:</strong> {artwork.department || 'Non renseignée'}</p>
            <p><strong>Classification / Type:</strong> {artwork.classification || artwork.objectName || 'Non renseignée'}</p>
            <p><strong>Technique:</strong> {artwork.medium || 'Non renseignée'}</p>
            <p><strong>Dimensions:</strong> {artwork.dimensions || 'Non renseignée'}</p>
            <p><strong>Culture / Période:</strong> {artwork.culture || artwork.period || 'Non renseignée'}</p>
            <p><strong>Lieu:</strong> {artwork.repository || 'Non renseignée'}</p>
          </div>
        </section>
      )}
    </main>
  );
}

export default ArtworkDetail;
