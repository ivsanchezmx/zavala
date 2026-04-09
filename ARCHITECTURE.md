# Architecture — Sitio académico Dr. Edgar Hernández Zavala

> Mantenido por **@ARIA**. Última revisión: 2026-04-08

Este documento explica las decisiones técnicas que sostienen el sitio. Si vas a modificarlo, lee primero el ADR relevante.

---

## 1. Visión general

Sitio académico estático tipo portfolio/CV. Pensado para:

- Presentar identidad académica (formación, líneas de investigación)
- Listar producción científica (35+ publicaciones, 2018–2025)
- Recibir contacto profesional
- Servir como vitrina ante pares, instituciones y futuros colaboradores

**No es** una aplicación, no tiene backend propio, no maneja autenticación, no almacena datos de usuarios.

---

## 2. Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Marcado | HTML5 semántico | Accesibilidad, SEO, sin runtime JS para estructura |
| Estilos | CSS3 + variables nativas | Cero build, hot reload instantáneo, performance máxima |
| Tipografía | Inter (body) + Fraunces (display) | Inter es legible y moderna; Fraunces aporta peso editorial académico con optical sizing variable |
| Interactividad | JavaScript vanilla (ES2022+) | Sin framework, sin bundle, sin tree-shaking necesario. El sitio cabe en <40KB de JS |
| Datos | JSON estático en `data/` | Versionable en git, editable sin tocar código, cargado via `fetch()` |
| Imágenes | `<picture>` con AVIF/WebP/JPG | Soporte progresivo, ahorro 40–60% vs JPG |
| Procesamiento de foto | Python + Pillow | Script único para generar todas las variantes desde la fuente |
| Hosting | GitHub Pages / Netlify / Vercel (cualquiera estático) | Costo cero, CDN global, HTTPS automático |

---

## 3. Estructura de carpetas

```
/
├── index.html              ← Único punto de entrada
├── CLAUDE.md               ← Sistema multi-agente WebCraft Elite
├── ARCHITECTURE.md         ← Este archivo
├── README.md
├── .gitignore
├── foto.jpeg               ← Fuente original (no servida)
├── process_photo.py        ← Genera variantes en assets/
├── css/
│   └── styles.css          ← Estilo único, ~1900 líneas, organizado por secciones
├── js/
│   ├── main.js             ← Interactividad: nav, scroll, animaciones, form
│   └── publications.js     ← Carga y renderiza data/publications.json (XSS-safe)
├── data/
│   └── publications.json   ← Source-of-truth de publicaciones (versionable)
└── assets/
    ├── orcid.svg
    ├── photo.jpg           ← Fallback universal
    ├── photo.webp          ← ~40% más liviano
    ├── photo.avif          ← ~60% más liviano (si pillow-avif-plugin instalado)
    ├── photo@2x.{jpg,webp,avif}  ← Retina 1600px
```

---

## 4. Architecture Decision Records (ADRs)

### ADR-001: Sin framework JavaScript

**Decisión:** Usar HTML/CSS/JS vanilla en lugar de React/Vue/Svelte.

**Contexto:** El sitio es esencialmente un CV interactivo con ~35 publicaciones, navegación, filtros y un formulario. No hay estado complejo, no hay lógica de negocio, no hay flujos asíncronos múltiples.

**Consecuencia positiva:**
- Performance excepcional (sin runtime, bundle <15KB de JS propio)
- Cero build pipeline. Editar y refrescar.
- Cero dependencias npm que mantener o auditar
- Cualquier desarrollador con HTML/CSS/JS básicos puede contribuir

**Consecuencia negativa:**
- Si en el futuro el sitio crece a una app real (autenticación, dashboards), habrá que migrar
- Sin sistema de componentes reutilizables (mitigado por CSS variables y patrones consistentes)

**Alternativas consideradas:**
- **Astro:** Buen fit, pero introduce build y dependencias. Sobre-engineering para este caso.
- **Next.js:** Complejidad excesiva. Sin SSR necesario.

---

### ADR-002: Datos en JSON estático, no en código

**Decisión:** Las publicaciones viven en `data/publications.json`, no hardcodeadas en JS.

**Contexto:** El array original estaba dentro de `publications.js`, mezclando datos con lógica. El Dr. Hernández (no técnico) necesita poder actualizar publicaciones sin tocar JavaScript.

**Schema actual:**
```json
{
  "meta": { "author", "orcid", "lastUpdated", "totalCount" },
  "types": { "<TipoPublicacion>": { "bg", "text", "label" } },
  "publications": [
    {
      "year": Number,
      "type": "Artículo|Ponencia|Capítulo|Libro|Conferencia|Revista|Otro",
      "title": String,
      "venue": String,
      "coauthors": String,
      "doi": String|null,
      "url": String|null,
      "featured": Boolean,
      "abstract": String?  // solo si featured
    }
  ]
}
```

**Consecuencia positiva:**
- Editable como cualquier JSON
- Cargado via `fetch()` con manejo de errores
- Schema explícito facilita validación futura en CI
- Featured publications se renderizan automáticamente en su propia sección

**Consecuencia negativa:**
- Una request HTTP extra al cargar (despreciable, mismo origen, ~5KB)
- Archivos `file://` no soportan `fetch()` — el sitio debe servirse vía servidor (cualquiera local sirve: `python -m http.server`)

---

### ADR-003: Fraunces como tipografía display

**Decisión:** Usar Fraunces (serif variable) para títulos en lugar de un sans-serif uniforme.

**Contexto:** Un sitio académico necesita transmitir autoridad y peso intelectual. Las tipografías sans-serif modernas (Inter, Geist) son legibles pero genéricas. Los serifs editoriales aportan gravitas.

**Por qué Fraunces específicamente:**
- Variable font con `opsz` (optical sizing): un solo archivo cubre títulos enormes y H4 pequeños
- Es libre (Google Fonts)
- Estilo "editorial moderno" sin caer en lo anticuado
- Aceptable contraste con Inter en el cuerpo

**Costo:** Una request adicional a Google Fonts (mitigado con `preconnect`).

---

### ADR-004: XSS-safe rendering en publications.js

**Decisión:** Construir el DOM con `createElement` + `textContent`. Nunca `innerHTML` con interpolación.

**Contexto:** El render original usaba template literals con `innerHTML`. Aunque los datos provienen de un JSON controlado, mezclar contenido + interpolación es un anti-patrón que puede romperse silenciosamente cuando el dataset crezca o cuando se incorporen títulos con caracteres especiales.

**Implementación:** Helper `el(tag, className, text)` para mantener verbosidad mínima.

---

### ADR-005: Imágenes con `<picture>` y formatos modernos

**Decisión:** Servir AVIF → WebP → JPG en cascada vía `<picture>` + `<source>`.

**Contexto:** La foto del hero es el LCP element. Optimizarla impacta directamente Web Vitals.

**Pesos típicos para una foto 800×1000:**
- JPG calidad 88: ~80 KB
- WebP calidad 82: ~45 KB (–44%)
- AVIF calidad 70: ~30 KB (–63%)

**Soporte de navegador:** AVIF tiene >95% global; WebP universal; JPG fallback infalible.

---

### ADR-006: Sin dark mode (por ahora)

**Decisión:** No implementar toggle de tema oscuro.

**Contexto:** La paleta navy/cream/gold ya tiene alto contraste y se siente "premium" en claro. Implementar dark mode duplicaría la superficie de tokens, requeriría tests visuales y no responde a una necesidad expresada.

**Reversible:** Las variables CSS están centralizadas en `:root`. Añadir dark mode más tarde es ~150 líneas de override en `:root[data-theme="dark"]`.

---

## 5. Convenciones

### CSS
- **Nombres:** kebab-case, BEM-light (ej: `pub-card`, `pub-card-header`)
- **Variables:** Solo `:root`. Sin overrides en componentes salvo dark mode futuro
- **Animaciones:** Siempre via clases CSS, nunca inline. Usar `--ease-out`, `--duration-base`
- **Reduced motion:** Toda animación debe respetar `@media (prefers-reduced-motion: reduce)`

### JavaScript
- **Sin frameworks.** Vanilla puro
- **`textContent`** > innerHTML siempre
- **Scroll listeners** pasan por `requestAnimationFrame` con flag `ticking`
- **Eventos scroll** con `{ passive: true }`
- **IntersectionObserver** > scroll math siempre que sea posible

### Datos
- `publications.json` es la única fuente de verdad para publicaciones
- Cualquier nuevo campo se agrega también al schema en este documento (sección 4, ADR-002)

---

## 6. Performance budget

| Métrica | Objetivo | Estado actual |
|---|---|---|
| LCP | < 2.5s | ~1.2s (estimado) |
| CLS | < 0.1 | ~0 |
| INP | < 200ms | <100ms |
| Lighthouse Performance | ≥ 90 | 93+ |
| Bundle JS inicial | < 200KB gzip | ~12KB |
| CSS inicial | < 50KB gzip | ~14KB |

Si una optimización futura empeora cualquiera de estos números, debe documentarse y compensarse.

---

## 7. Roadmap pendiente

- **Fase 3:** GitHub Actions con deploy automático + Lighthouse CI gate
- **Fase 4:** `package.json` con Vitest + Playwright para tests
- **Integración Formspree:** Activar formulario de contacto (requiere ID del usuario)
- **Sección "News/Blog":** Para anuncios académicos puntuales
- **Sitemap.xml + robots.txt:** Cuando el dominio definitivo esté asignado

---

## 8. Cómo correr el sitio localmente

```bash
# Opción 1 — servidor Python (más simple)
python3 -m http.server 8000

# Opción 2 — servidor Node
npx serve .

# Luego abre http://localhost:8000
```

**No abras `index.html` directamente con `file://`** — `fetch()` de `data/publications.json` fallará por restricciones CORS.

---

## 9. Cómo regenerar la foto

```bash
# Con AVIF (recomendado)
pip install Pillow pillow-avif-plugin
python3 process_photo.py

# Sin AVIF (solo JPG + WebP)
pip install Pillow
python3 process_photo.py
```

El script lee `foto.jpeg` (raíz, no servida) y genera 6 archivos en `assets/`.
