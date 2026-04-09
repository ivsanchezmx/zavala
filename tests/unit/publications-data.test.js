/**
 * Tests de integridad sobre data/publications.json.
 * Estos tests garantizan que el dataset real siempre cumple el contrato.
 * Si rompes el JSON, este test te avisa antes del deploy.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../../data/publications.json');

const VALID_TYPES = ['Artículo', 'Ponencia', 'Capítulo', 'Libro', 'Conferencia', 'Revista', 'Otro'];

let data;

beforeAll(() => {
  data = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));
});

describe('publications.json — estructura', () => {
  it('tiene bloques meta, types y publications', () => {
    expect(data).toHaveProperty('meta');
    expect(data).toHaveProperty('types');
    expect(data).toHaveProperty('publications');
    expect(Array.isArray(data.publications)).toBe(true);
  });

  it('meta.author y meta.orcid presentes', () => {
    expect(data.meta.author).toBeTruthy();
    expect(data.meta.orcid).toMatch(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/);
  });
});

describe('publications.json — types', () => {
  it.each(VALID_TYPES)('define el tipo "%s"', (type) => {
    expect(data.types).toHaveProperty(type);
    expect(data.types[type].bg).toMatch(/^#[0-9a-f]{3,8}$/i);
    expect(data.types[type].text).toMatch(/^#[0-9a-f]{3,8}$/i);
  });
});

describe('publications.json — cada publicación', () => {
  it('tiene al menos 1 publicación', () => {
    expect(data.publications.length).toBeGreaterThan(0);
  });

  it('todas tienen year, type y title no vacíos', () => {
    data.publications.forEach((pub, i) => {
      expect(pub.year, `publication[${i}].year`).toBeTypeOf('number');
      expect(pub.year, `publication[${i}].year fuera de rango`).toBeGreaterThanOrEqual(1990);
      expect(pub.year, `publication[${i}].year fuera de rango`).toBeLessThanOrEqual(2100);
      expect(VALID_TYPES, `publication[${i}].type inválido: ${pub.type}`).toContain(pub.type);
      expect(pub.title, `publication[${i}].title vacío`).toBeTruthy();
      expect(pub.title.length, `publication[${i}].title muy largo`).toBeLessThan(300);
    });
  });

  it('publicaciones featured tienen abstract', () => {
    const featuredWithoutAbstract = data.publications.filter(p => p.featured && !p.abstract);
    expect(featuredWithoutAbstract).toHaveLength(0);
  });

  it('DOIs tienen formato 10.XXXX/...', () => {
    data.publications
      .filter(p => p.doi)
      .forEach(p => {
        expect(p.doi, `DOI inválido en "${p.title}"`).toMatch(/^10\.\d{4,}/);
      });
  });

  it('URLs son válidas', () => {
    data.publications
      .filter(p => p.url)
      .forEach(p => {
        expect(() => new URL(p.url), `URL inválida en "${p.title}"`).not.toThrow();
      });
  });

  it('no hay títulos duplicados en el mismo año', () => {
    const seen = new Set();
    const duplicates = [];
    data.publications.forEach(p => {
      const key = `${p.year}::${p.title.toLowerCase().trim()}`;
      if (seen.has(key)) duplicates.push(p.title);
      seen.add(key);
    });
    expect(duplicates).toEqual([]);
  });
});

describe('publications.json — coherencia', () => {
  it('totalCount coincide con la cantidad real (si está definido)', () => {
    if (data.meta.totalCount != null) {
      expect(data.meta.totalCount).toBe(data.publications.length);
    }
  });

  it('hay al menos 1 publicación featured', () => {
    const featured = data.publications.filter(p => p.featured);
    expect(featured.length).toBeGreaterThan(0);
  });

  it('cubre rango de años contiguo razonable', () => {
    const years = [...new Set(data.publications.map(p => p.year))].sort();
    const range = years[years.length - 1] - years[0];
    expect(range).toBeGreaterThan(0);
    expect(range).toBeLessThan(50);
  });
});
