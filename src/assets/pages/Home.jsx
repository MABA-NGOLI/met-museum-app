import { useState } from 'react';

function Home() {
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);

  const artworkTypes = ['Peinture', 'Sculpture', 'Photographie', 'Dessin', 'Textile'];

  const toggleType = (type) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  };

  return (
    <main className="home-hero container">
      <h1 className="hero-title">Collection MET Museum</h1>
      <p className="hero-subtitle">Explorez des milliers d&apos;oeuvres d&apos;art du monde entier</p>

      <div className="search-wrap d-flex justify-content-center">
        <div className="search-input-wrap">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            className="hero-search"
            placeholder="Rechercher par titre, artiste, periode..."
          />
        </div>
      </div>

      <section className="filters-bar">
        <div className="filters-inner">
          <span className="filters-label">Filtres</span>
          <select className="filter-select" defaultValue="">
            <option value="" disabled>
              Departement
            </option>
          </select>
          <div className="type-filter-wrap">
            <button
              type="button"
              className="filter-select type-filter-btn"
              onClick={() => setIsTypeMenuOpen((prev) => !prev)}
            >
              {selectedTypes.length > 0
                ? `Type d'oeuvre (${selectedTypes.length})`
                : "Type d'oeuvre"}
            </button>

            {isTypeMenuOpen && (
              <div className="type-filter-menu">
                {artworkTypes.map((type) => (
                  <label key={type} className="type-option">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleType(type)}
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
