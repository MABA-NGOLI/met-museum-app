import FavoriteButton from './FavoriteButton';

function ArtworkCard({
  artwork,
  isFavorite,
  onToggleFavorite,
  onOpen,
  favoriteLabel,
}) {
  return (
    <article
      className="result-card clickable-card"
      onClick={() => onOpen(artwork)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(artwork);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <FavoriteButton
        isFavorite={isFavorite}
        onClick={(event) => onToggleFavorite(event, artwork.objectID)}
        label={favoriteLabel}
      />
      <img
        src={artwork.primaryImageSmall || artwork.primaryImage}
        alt={artwork.title}
        className="result-image"
      />
      <div className="result-body">
        <h3 className="result-title">{artwork.title || 'Sans titre'}</h3>
        <p className="result-meta">{artwork.artistDisplayName || 'Artiste inconnu'}</p>
        <p className="result-meta">{artwork.objectDate || 'Date inconnue'}</p>
      </div>
    </article>
  );
}

export default ArtworkCard;
