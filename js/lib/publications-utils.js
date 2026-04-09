/**
 * Utilidades puras para filtrar y agrupar publicaciones.
 * Sin dependencias del DOM — testeable.
 */

export function filterByType(publications, type) {
  if (!Array.isArray(publications)) return [];
  if (!type || type === 'Todos') return publications;
  return publications.filter(p => p.type === type);
}

export function groupByYear(publications) {
  if (!Array.isArray(publications)) return {};
  return publications.reduce((acc, pub) => {
    (acc[pub.year] ||= []).push(pub);
    return acc;
  }, {});
}

export function sortYearsDesc(grouped) {
  return Object.keys(grouped)
    .map(Number)
    .sort((a, b) => b - a);
}

export function getFeatured(publications, limit = 3) {
  if (!Array.isArray(publications)) return [];
  return publications.filter(p => p.featured).slice(0, limit);
}

export function countByType(publications) {
  if (!Array.isArray(publications)) return {};
  return publications.reduce((acc, p) => {
    acc[p.type] = (acc[p.type] || 0) + 1;
    return acc;
  }, {});
}

export function getYearRange(publications) {
  if (!Array.isArray(publications) || publications.length === 0) {
    return { min: null, max: null };
  }
  const years = publications.map(p => p.year).filter(y => typeof y === 'number');
  return { min: Math.min(...years), max: Math.max(...years) };
}
