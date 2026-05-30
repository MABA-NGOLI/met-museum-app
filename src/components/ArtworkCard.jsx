import FavoriteButton from './FavoriteButton';

const normalizeArtist = (name) => {
  if (!name) return 'Inconnu';
  return name.trim().toLowerCase() === 'unknown' ? 'Inconnu' : name;
};

function ArtworkCard({
  artwork,
  isFavorite,
  onToggleFavorite,
  onOpen,
  favoriteLabel,
}) {
  const clickable = typeof onOpen === 'function';

  return (
    <article
      className={`result-card ${clickable ? 'clickable-card' : ''}`}
      onClick={clickable ? () => onOpen(artwork) : undefined}
      onKeyDown={
        clickable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onOpen(artwork);
              }
            }
          : undefined
      }
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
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
        <p className="result-meta">{normalizeArtist(artwork.artistDisplayName)}</p>
        <p className="result-meta">{artwork.objectDate || 'Date inconnue'}</p>
      </div>
    </article>
  );
}

export default ArtworkCard;
