import { describe, it, expect } from 'vitest';
import {
  filterByType,
  groupByYear,
  sortYearsDesc,
  getFeatured,
  countByType,
  getYearRange
} from '../../js/lib/publications-utils.js';

const sample = [
  { year: 2025, type: 'Artículo', title: 'A1', featured: true },
  { year: 2025, type: 'Ponencia', title: 'P1', featured: false },
  { year: 2024, type: 'Artículo', title: 'A2', featured: false },
  { year: 2024, type: 'Libro',    title: 'L1', featured: true },
  { year: 2023, type: 'Artículo', title: 'A3', featured: true },
  { year: 2023, type: 'Capítulo', title: 'C1', featured: false }
];

describe('filterByType', () => {
  it('devuelve todas con "Todos"', () => {
    expect(filterByType(sample, 'Todos')).toHaveLength(6);
  });

  it('devuelve todas sin tipo', () => {
    expect(filterByType(sample, undefined)).toHaveLength(6);
    expect(filterByType(sample, null)).toHaveLength(6);
  });

  it('filtra por Artículo', () => {
    const result = filterByType(sample, 'Artículo');
    expect(result).toHaveLength(3);
    expect(result.every(p => p.type === 'Artículo')).toBe(true);
  });

  it('devuelve vacío si no hay coincidencias', () => {
    expect(filterByType(sample, 'NoExiste')).toHaveLength(0);
  });

  it('maneja entradas no-array de forma segura', () => {
    expect(filterByType(null, 'Todos')).toEqual([]);
    expect(filterByType(undefined, 'Todos')).toEqual([]);
  });
});

describe('groupByYear', () => {
  it('agrupa publicaciones por año', () => {
    const grouped = groupByYear(sample);
    expect(grouped[2025]).toHaveLength(2);
    expect(grouped[2024]).toHaveLength(2);
    expect(grouped[2023]).toHaveLength(2);
  });

  it('preserva el orden interno dentro de cada año', () => {
    const grouped = groupByYear(sample);
    expect(grouped[2025][0].title).toBe('A1');
    expect(grouped[2025][1].title).toBe('P1');
  });

  it('devuelve objeto vacío para entrada inválida', () => {
    expect(groupByYear(null)).toEqual({});
  });
});

describe('sortYearsDesc', () => {
  it('ordena años en orden descendente', () => {
    const grouped = groupByYear(sample);
    expect(sortYearsDesc(grouped)).toEqual([2025, 2024, 2023]);
  });
});

describe('getFeatured', () => {
  it('devuelve solo featured con límite por defecto 3', () => {
    const featured = getFeatured(sample);
    expect(featured).toHaveLength(3);
    expect(featured.every(p => p.featured)).toBe(true);
  });

  it('respeta el límite custom', () => {
    expect(getFeatured(sample, 2)).toHaveLength(2);
    expect(getFeatured(sample, 10)).toHaveLength(3);
  });
});

describe('countByType', () => {
  it('cuenta correctamente por tipo', () => {
    const counts = countByType(sample);
    expect(counts['Artículo']).toBe(3);
    expect(counts['Ponencia']).toBe(1);
    expect(counts['Libro']).toBe(1);
    expect(counts['Capítulo']).toBe(1);
  });

  it('devuelve {} para entrada inválida', () => {
    expect(countByType(null)).toEqual({});
  });
});

describe('getYearRange', () => {
  it('encuentra min y max', () => {
    expect(getYearRange(sample)).toEqual({ min: 2023, max: 2025 });
  });

  it('devuelve nulls para array vacío', () => {
    expect(getYearRange([])).toEqual({ min: null, max: null });
  });

  it('maneja entrada inválida', () => {
    expect(getYearRange(null)).toEqual({ min: null, max: null });
  });
});
