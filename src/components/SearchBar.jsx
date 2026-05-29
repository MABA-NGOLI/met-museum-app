function SearchBar({ value, onChange, onEnter }) {
  return (
    <div className="search-wrap d-flex justify-content-center">
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          <i className="bi bi-search search-icon-svg" />
        </span>
        <input
          type="text"
          className="hero-search"
          placeholder="Rechercher par titre, artiste, periode..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onEnter}
        />
      </div>
    </div>
  );
}

export default SearchBar;
