function SearchBar({ value, onChange, onEnter }) {
  return (
    <div className="search-wrap d-flex justify-content-center">
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="search-icon-svg">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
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
