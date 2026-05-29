const BASE_URL = '/api/met';

export async function searchArtworks({
  query,
  hasImages = true,
  departmentId = '',
  titleOnly = false,
}) {
  if (!query?.trim()) {
    return { total: 0, objectIDs: [] };
  }

  const params = new URLSearchParams({
    q: query.trim(),
  });

  if (hasImages) {
    params.set('hasImages', 'true');
  }

  if (departmentId) {
    params.set('departmentId', String(departmentId));
  }

  if (titleOnly) {
    params.set('title', 'true');
  }

  const response = await fetch(`${BASE_URL}/search?${params.toString()}`);

  if (!response.ok) {
    throw new Error('Erreur lors de la recherche');
  }

  return response.json();
}

export async function getArtworkById(objectId) {
  const response = await fetch(`${BASE_URL}/objects/${objectId}`);

  if (!response.ok) {
    throw new Error('Erreur lors du chargement des details');
  }

  return response.json();
}
