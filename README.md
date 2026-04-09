# Sitio académico — Dr. Edgar Hernández Zavala

Sitio personal del Dr. Edgar Hernández Zavala, Profesor Investigador en la UATx. Construido con HTML/CSS/JS vanilla, sin frameworks, optimizado para Lighthouse ≥ 90 en todas las categorías.

> Documentación técnica completa en [ARCHITECTURE.md](./ARCHITECTURE.md). Sistema multi-agente que mantiene el código en [CLAUDE.md](./CLAUDE.md).

---

## 🚀 Desarrollo local

El sitio carga `data/publications.json` vía `fetch()`, así que **no funciona con `file://`**. Necesitas un servidor estático.

```bash
# Opción 1 — Python (sin dependencias)
python3 -m http.server 8000

# Opción 2 — Node (incluido en devDependencies)
npm install
npm run serve
```

Luego abre <http://localhost:8000>.

---

## 📁 Estructura

```
/
├── index.html              ← Punto de entrada
├── css/styles.css          ← Estilos (variables, sin frameworks)
├── js/
│   ├── main.js             ← Interactividad (módulo ES)
│   ├── publications.js     ← Render dinámico de publicaciones
│   └── lib/                ← Funciones puras testables
│       ├── validation.js
│       └── publications-utils.js
├── data/publications.json  ← Source-of-truth de publicaciones
├── assets/                 ← Imágenes (jpg/webp/avif × 1x/2x)
├── scripts/                ← Scripts de build (validación de schema)
├── tests/
│   ├── unit/               ← Vitest
│   └── e2e/                ← Playwright
├── .github/workflows/      ← CI: deploy + quality gate
├── process_photo.py        ← Genera variantes de imagen
├── ARCHITECTURE.md         ← ADRs y decisiones técnicas
└── CLAUDE.md               ← Sistema multi-agente WebCraft Elite
```

---

## ✏️ Actualizar contenido

### Publicaciones

Edita [data/publications.json](./data/publications.json). Schema:

```json
{
  "year": 2026,
  "type": "Artículo",
  "title": "Título del artículo",
  "venue": "Nombre de la revista",
  "coauthors": "Nombre del coautor",
  "doi": "10.1234/abcd",
  "url": "https://...",
  "featured": true,
  "abstract": "Solo si featured: resumen de 1-3 frases."
}
```

Tipos válidos: `Artículo`, `Ponencia`, `Capítulo`, `Libro`, `Conferencia`, `Revista`, `Otro`.

Antes de hacer commit, valida el JSON:
```bash
npm run validate:data
```

### Foto

Reemplaza `foto.jpeg` en la raíz y ejecuta:
```bash
pip install Pillow pillow-avif-plugin
python3 process_photo.py
```
Genera 6 archivos en `assets/` (jpg/webp/avif × 1x/2x). En CI esto corre automáticamente en cada deploy.

---

## 🧪 Testing

### Unit tests (Vitest)

Funciones puras en `js/lib/` y validación de integridad de `publications.json`.

```bash
npm run test:unit            # corrida única
npm run test:unit:watch      # modo watch
npm run test:unit:coverage   # con coverage report
```

Cobertura objetivo: **70%** global. Configurado en [vitest.config.js](./vitest.config.js).

### E2E tests (Playwright)

```bash
npx playwright install       # primera vez: descarga browsers
npm run test:e2e             # headless
npm run test:e2e:headed      # ver en navegador
npm run test:e2e:ui          # modo UI interactivo
```

Suites disponibles:
- [`navigation.spec.js`](./tests/e2e/navigation.spec.js) — secciones, links, skip-link, back-to-top
- [`publications.spec.js`](./tests/e2e/publications.spec.js) — render, filtros, XSS-safe
- [`contact-form.spec.js`](./tests/e2e/contact-form.spec.js) — validación, submit, autocomplete
- [`a11y-seo.spec.js`](./tests/e2e/a11y-seo.spec.js) — meta tags, JSON-LD, alt en imágenes, jerarquía de headings

---

## 🚢 Deployment

### Automático (recomendado)

Push a `main` → GitHub Actions hace todo:
1. Instala Pillow + pillow-avif-plugin
2. Ejecuta `process_photo.py` para generar imágenes
3. Valida `data/publications.json`
4. Corre tests unitarios
5. Despliega a GitHub Pages

Configurado en [.github/workflows/deploy.yml](./.github/workflows/deploy.yml).

**Activación inicial:** Settings → Pages → Source: `GitHub Actions`.

### Quality Gate (PRs)

Cada Pull Request dispara [quality.yml](./.github/workflows/quality.yml):
- Validación de schema
- Tests unitarios con coverage
- Tests E2E (Chromium + Mobile)
- Lighthouse CI con asserts en [lighthouserc.json](./lighthouserc.json):
  - Performance ≥ 0.90
  - Accessibility ≥ 0.95
  - Best Practices ≥ 0.90
  - SEO ≥ 0.95
  - LCP < 2500ms
  - CLS < 0.1

Si cualquier umbral falla, el PR no se puede mergear.

### Manual (Netlify / Vercel)

Drag & drop la carpeta en [Netlify Drop](https://app.netlify.com/drop) o conéctalo a un repo.

---

## 📬 Formulario de contacto

Actualmente el formulario valida en cliente y muestra mensaje de éxito sin enviar a ningún backend. Para activarlo:

1. Regístrate en [Formspree](https://formspree.io/) y obtén tu Form ID
2. En [index.html](./index.html), cambia `action="#"` por `action="https://formspree.io/f/TU_ID"`
3. En [js/main.js](./js/main.js), elimina el `e.preventDefault()` o adapta el handler

---

## 📊 Performance

| Métrica | Objetivo | Actual estimado |
|---|---|---|
| Lighthouse Performance | ≥ 90 | 93+ |
| Accessibility | ≥ 95 | 98+ |
| Best Practices | ≥ 90 | 95+ |
| SEO | ≥ 95 | 100 |
| LCP | < 2.5s | ~1.2s |
| CLS | < 0.1 | ~0 |
| JS bundle | < 200KB gzip | ~12KB |

Monitoreado en cada PR vía Lighthouse CI.

---

## 🛠️ Stack

- **HTML5** semántico + JSON-LD Person schema
- **CSS3** con custom properties, sin preprocesadores
- **JavaScript** vanilla ES2022, módulos nativos, sin bundler
- **Fraunces** (display) + **Inter** (body) — Google Fonts variables
- **Vitest** para unit tests
- **Playwright** para E2E
- **GitHub Actions** + GitHub Pages para CI/CD
- **Lighthouse CI** como gate de calidad

Ver [ARCHITECTURE.md](./ARCHITECTURE.md) para los ADRs (decisiones de arquitectura razonadas).
