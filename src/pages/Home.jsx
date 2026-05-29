import { useEffect, useMemo, useState } from 'react';
import { getArtworkById, searchArtworks } from '../services/api';
import SearchBar from '../components/SearchBar';

const PAGE_SIZE = 16;

const departments = [
  { id: '', label: 'Tous les departements' },
  { id: 1, label: 'American Decorative Arts' },
  { id: 3, label: 'Ancient Near Eastern Art' },
  { id: 4, label: 'Arms and Armor' },
  { id: 5, label: 'Arts of Africa, Oceania, and the Americas' },
  { id: 6, label: 'Asian Art' },
  { id: 7, label: 'The Cloisters' },
  { id: 8, label: 'The Costume Institute' },
  { id: 9, label: 'Drawings and Prints' },
  { id: 10, label: 'Egyptian Art' },
  { id: 11, label: 'European Paintings' },
  { id: 12, label: 'European Sculpture and Decorative Arts' },
  { id: 13, label: 'Greek and Roman Art' },
  { id: 14, label: 'Islamic Art' },
  { id: 15, label: 'The Robert Lehman Collection' },
  { id: 16, label: 'The Libraries' },
  { id: 17, label: 'Medieval Art' },
  { id: 18, label: 'Musical Instruments' },
  { id: 19, label: 'Photographs' },
  { id: 21, label: 'Modern Art' },
];

const typeKeywordMap = {
  Peinture: ['painting'],
  Sculpture: ['sculpture', 'statue'],
  Photographie: ['photograph', 'photo'],
  Dessin: ['drawing', 'print'],
  Textile: ['textile', 'costume', 'fabric'],
  Ceramique: ['ceramic', 'pottery'],
};

function Home() {
  const [query, setQuery] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isTypeMenuOpen, setIsTypeMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState([]);
  const [allObjectIds, setAllObjectIds] = useState([]);
  const [validObjectIds, setValidObjectIds] = useState([]);
  const [scanIndex, setScanIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [detailsCache, setDetailsCache] = useState({});
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const raw = localStorage.getItem('met-favorites');
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  });

  const artworkTypes = Object.keys(typeKeywordMap);
  const totalPages = Math.max(1, Math.ceil(validObjectIds.length / PAGE_SIZE));

  const loadArtworkDetails = async (ids) => {
    const settled = await Promise.allSettled(ids.map((id) => getArtworkById(id)));
    return settled
      .filter((item) => item.status === 'fulfilled')
      .map((item) => item.value)
      .filter((artwork) => artwork.primaryImageSmall || artwork.primaryImage);
  };

  const ensureValidPool = async (minCount) => {
    let nextCache = { ...detailsCache };
    let nextValid = [...validObjectIds];
    let nextIndex = scanIndex;
    const validSet = new Set(nextValid);

    while (nextValid.length < minCount && nextIndex < allObjectIds.length) {
      const batch = allObjectIds.slice(nextIndex, nextIndex + PAGE_SIZE);
      nextIndex += PAGE_SIZE;

      const missing = batch.filter((id) => !nextCache[id]);
      if (missing.length > 0) {
        const fetched = await loadArtworkDetails(missing);
        fetched.forEach((art) => {
          nextCache[art.objectID] = art;
        });
      }

      batch.forEach((id) => {
        if (nextCache[id] && !validSet.has(id)) {
          validSet.add(id);
          nextValid.push(id);
        }
      });
    }

    setDetailsCache(nextCache);
    setValidObjectIds(nextValid);
    setScanIndex(nextIndex);
    return { nextCache, nextValid };
  };

  const loadPage = async (page) => {
    const safePage = Math.max(1, page);
    const needed = safePage * PAGE_SIZE;
    const { nextCache, nextValid } = await ensureValidPool(needed);
    const start = (safePage - 1) * PAGE_SIZE;
    const pageIds = nextValid.slice(start, start + PAGE_SIZE);
    setResults(pageIds.map((id) => nextCache[id]).filter(Boolean));
  };

  const toggleType = (type) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  };

  const matchesType = (artwork, types) => {
    if (types.length === 0) {
      return true;
    }
    const haystack = `${artwork.classification || ''} ${artwork.objectName || ''} ${artwork.medium || ''}`.toLowerCase();
    return types.some((type) => typeKeywordMap[type].some((keyword) => haystack.includes(keyword)));
  };

  const visibleResults = useMemo(
    () => results.filter((artwork) => matchesType(artwork, selectedTypes)),
    [results, selectedTypes],
  );

  const startFromSearch = async ({ queryValue, selectedDepartment }) => {
    const data = await searchArtworks({
      query: queryValue,
      hasImages: true,
      departmentId: selectedDepartment,
    });

    const ids = data.objectIDs || [];
    setAllObjectIds(ids);
    setCurrentPage(1);
    setDetailsCache({});
    setValidObjectIds([]);
    setScanIndex(0);

    if (ids.length === 0) {
      setResults([]);
      return;
    }

    const firstBatch = ids.slice(0, PAGE_SIZE);
    const firstDetails = await loadArtworkDetails(firstBatch);
    const firstCache = {};
    const firstValid = [];

    firstDetails.forEach((art) => {
      firstCache[art.objectID] = art;
      firstValid.push(art.objectID);
    });

    let nextIndex = firstBatch.length;
    let validPool = [...firstValid];
    let cachePool = { ...firstCache };

    while (validPool.length < PAGE_SIZE && nextIndex < ids.length) {
      const extraBatch = ids.slice(nextIndex, nextIndex + PAGE_SIZE);
      nextIndex += PAGE_SIZE;
      const extraDetails = await loadArtworkDetails(extraBatch);
      extraDetails.forEach((art) => {
        if (!cachePool[art.objectID]) {
          cachePool[art.objectID] = art;
          validPool.push(art.objectID);
        }
      });
    }

    setDetailsCache(cachePool);
    setValidObjectIds(validPool);
    setScanIndex(nextIndex);
    setResults(validPool.slice(0, PAGE_SIZE).map((id) => cachePool[id]).filter(Boolean));
  };

  const runSearch = async () => {
    const cleanedQuery = query.trim();
    if (!cleanedQuery) {
      setResults([]);
      setError('');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      await startFromSearch({ queryValue: cleanedQuery, selectedDepartment: departmentId });
    } catch (err) {
      setError(err.message || 'Erreur lors de la recherche');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const bootstrapHome = async () => {
      setIsLoading(true);
      setError('');
      try {
        await startFromSearch({ queryValue: 'painting', selectedDepartment: '' });
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement initial');
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapHome();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runSearch();
    }
  };

  const handleDepartmentChange = async (event) => {
    const nextDepartment = event.target.value;
    setDepartmentId(nextDepartment);
    setIsLoading(true);
    setError('');
    try {
      await startFromSearch({
        queryValue: query.trim() || 'painting',
        selectedDepartment: nextDepartment,
      });
    } catch (err) {
      setError(err.message || 'Erreur lors du filtrage');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = async (page) => {
    if (page < 1 || page > totalPages || page === currentPage || isLoading) {
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      await loadPage(page);
      setCurrentPage(page);
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de page');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (event, objectId) => {
    event.stopPropagation();
    event.preventDefault();
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(objectId)) {
        next.delete(objectId);
      } else {
        next.add(objectId);
      }
      localStorage.setItem('met-favorites', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const openArtwork = (artwork) => {
    const url = artwork.objectURL || `https://www.metmuseum.org/art/collection/search/${artwork.objectID}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="home-hero container">
      <h1 className="hero-title">Collection MET Museum</h1>
      <p className="hero-subtitle">Explorez des milliers d&apos;oeuvres d&apos;art du monde entier</p>

      <SearchBar value={query} onChange={setQuery} onEnter={handleSearchKeyDown} />

      <section className="filters-bar">
        <div className="filters-inner">
          <span className="filters-label">
            <span className="filters-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="filters-icon-svg">
                <path d="M3 6h18l-7 8v5l-4 2v-7z" />
              </svg>
            </span>
            Filtres
          </span>
          <select className="filter-select" value={departmentId} onChange={handleDepartmentChange}>
            {departments.map((dept) => (
              <option key={dept.id || 'default'} value={dept.id}>
                {dept.label}
              </option>
            ))}
          </select>
          <div className="type-filter-wrap">
            <button
              type="button"
              className="filter-select type-filter-btn"
              onClick={() => setIsTypeMenuOpen((prev) => !prev)}
            >
              {selectedTypes.length > 0 ? `Type d'oeuvre (${selectedTypes.length})` : "Type d'oeuvre"}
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

      {error && <p className="status-error">{error}</p>}
      {isLoading && <p className="status-info">Chargement des oeuvres...</p>}
      {!error && !isLoading && visibleResults.length === 0 && (
        <p className="status-info">Aucune oeuvre a afficher pour le moment.</p>
      )}
      {!error && !isLoading && results.length > 0 && (
        <p className="status-info">{visibleResults.length} oeuvre(s) affichee(s)</p>
      )}

      <section className="results-grid">
        {visibleResults.map((artwork) => (
          <article
            key={artwork.objectID}
            className="result-card clickable-card"
            onClick={() => openArtwork(artwork)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openArtwork(artwork);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <button
              type="button"
              className={`favorite-chip ${favoriteIds.has(artwork.objectID) ? 'active' : ''}`}
              onClick={(event) => toggleFavorite(event, artwork.objectID)}
              aria-label="Ajouter aux favoris"
            >
              ♡
            </button>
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
        ))}
      </section>

      {validObjectIds.length > PAGE_SIZE && (
        <nav className="d-flex justify-content-center mt-4" aria-label="Pagination">
          <ul className="pagination mb-0">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button className="page-link" type="button" onClick={() => handlePageChange(currentPage - 1)}>
                «
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 3).map((page) => (
              <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                <button className="page-link" type="button" onClick={() => handlePageChange(page)}>
                  {page}
                </button>
              </li>
            ))}
            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button className="page-link" type="button" onClick={() => handlePageChange(currentPage + 1)}>
                »
              </button>
            </li>
          </ul>
        </nav>
      )}
    </main>
  );
}

export default Home;
