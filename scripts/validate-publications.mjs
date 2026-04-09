#!/usr/bin/env node
/**
 * Validador de schema para data/publications.json
 * Garantiza integridad de datos antes del deploy.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../data/publications.json');

const VALID_TYPES = ['Artículo', 'Ponencia', 'Capítulo', 'Libro', 'Conferencia', 'Revista', 'Otro'];
const REQUIRED_FIELDS = ['year', 'type', 'title'];
const OPTIONAL_FIELDS = ['venue', 'coauthors', 'doi', 'url', 'featured', 'abstract'];
const ALL_FIELDS = new Set([...REQUIRED_FIELDS, ...OPTIONAL_FIELDS]);

const errors = [];
const warnings = [];

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

let data;
try {
  data = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));
} catch (e) {
  console.error(`✗ No se pudo leer/parsear ${DATA_PATH}:`, e.message);
  process.exit(1);
}

// ─── Estructura raíz ─────────────────────────────────────
if (!data.meta) fail('Falta el bloque "meta"');
if (!data.types) fail('Falta el bloque "types"');
if (!Array.isArray(data.publications)) fail('"publications" debe ser un array');

// ─── Meta ────────────────────────────────────────────────
if (data.meta) {
  if (!data.meta.author) fail('meta.author requerido');
  if (!data.meta.lastUpdated) warn('meta.lastUpdated no especificado');
  if (typeof data.meta.totalCount !== 'number') warn('meta.totalCount debería ser numérico');
}

// ─── Types ───────────────────────────────────────────────
if (data.types) {
  VALID_TYPES.forEach(t => {
    if (!data.types[t]) fail(`Falta tipo en "types": ${t}`);
    else {
      const def = data.types[t];
      if (!def.bg || !def.text) fail(`types.${t} requiere "bg" y "text"`);
      if (!/^#[0-9a-f]{3,8}$/i.test(def.bg)) fail(`types.${t}.bg no es color hex válido: ${def.bg}`);
      if (!/^#[0-9a-f]{3,8}$/i.test(def.text)) fail(`types.${t}.text no es color hex válido: ${def.text}`);
    }
  });
}

// ─── Publications ────────────────────────────────────────
if (Array.isArray(data.publications)) {
  data.publications.forEach((pub, i) => {
    const ctx = `publications[${i}] (${pub.title || 'sin título'})`;

    REQUIRED_FIELDS.forEach(f => {
      if (pub[f] === undefined || pub[f] === null || pub[f] === '') {
        fail(`${ctx}: campo requerido "${f}" falta o vacío`);
      }
    });

    if (typeof pub.year !== 'number' || pub.year < 1990 || pub.year > 2100) {
      fail(`${ctx}: year inválido (${pub.year})`);
    }

    if (pub.type && !VALID_TYPES.includes(pub.type)) {
      fail(`${ctx}: type inválido "${pub.type}". Válidos: ${VALID_TYPES.join(', ')}`);
    }

    if (pub.title && pub.title.length > 250) {
      warn(`${ctx}: título muy largo (${pub.title.length} chars)`);
    }

    if (pub.featured && !pub.abstract) {
      warn(`${ctx}: marcado como featured pero sin abstract`);
    }

    if (pub.doi && !/^10\.\d{4,}/.test(pub.doi)) {
      fail(`${ctx}: doi no parece válido (debe empezar con 10.XXXX): ${pub.doi}`);
    }

    if (pub.url) {
      try { new URL(pub.url); }
      catch { fail(`${ctx}: url inválida: ${pub.url}`); }
    }

    // Detectar campos desconocidos (typos)
    Object.keys(pub).forEach(k => {
      if (!ALL_FIELDS.has(k)) warn(`${ctx}: campo desconocido "${k}"`);
    });
  });

  // Verificar coherencia con totalCount
  if (data.meta?.totalCount && data.meta.totalCount !== data.publications.length) {
    warn(`meta.totalCount (${data.meta.totalCount}) ≠ publications.length (${data.publications.length})`);
  }

  // Detectar duplicados (mismo título + año)
  const seen = new Map();
  data.publications.forEach((pub, i) => {
    const key = `${pub.year}::${pub.title?.toLowerCase().trim()}`;
    if (seen.has(key)) {
      warn(`Posible duplicado: "${pub.title}" (${pub.year}) — índices ${seen.get(key)} y ${i}`);
    } else {
      seen.set(key, i);
    }
  });
}

// ─── Reporte ─────────────────────────────────────────────
console.log(`\n📋 Validación de ${DATA_PATH}`);
console.log(`   Publicaciones: ${data.publications?.length ?? 0}`);

if (warnings.length) {
  console.log(`\n⚠  ${warnings.length} advertencia${warnings.length !== 1 ? 's' : ''}:`);
  warnings.forEach(w => console.log(`   • ${w}`));
}

if (errors.length) {
  console.log(`\n✗ ${errors.length} error${errors.length !== 1 ? 'es' : ''}:`);
  errors.forEach(e => console.log(`   • ${e}`));
  console.log('');
  process.exit(1);
}

console.log(`\n✓ Schema válido.\n`);
process.exit(0);
