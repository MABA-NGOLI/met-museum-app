function FavoriteButton({ isFavorite, onClick, label }) {
  return (
    <button
      type="button"
      className={`favorite-chip ${isFavorite ? 'active' : ''}`}
      onClick={onClick}
      aria-label={label}
    >
      <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
    </button>
  );
}

export default FavoriteButton;
