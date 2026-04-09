/* ============================================================
   Publicaciones — render dinámico desde data/publications.json
   - XSS-safe: usa createElement + textContent
   - Featured publications carousel
   - Filtros con conteo en vivo
   ============================================================ */
import {
  filterByType,
  groupByYear,
  sortYearsDesc,
  getFeatured,
  countByType,
  getYearRange
} from './lib/publications-utils.js';

(async function () {
  const container = document.getElementById('publications-list');
  const filtersContainer = document.querySelector('.pub-filters');
  const noResults = document.getElementById('pub-no-results');
  const counterEl = document.querySelector('.pub-counter');
  const featuredContainer = document.getElementById('featured-pub-grid');

  // Helper: crear elemento con clase y texto
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  // Helper: crear ícono SVG referenciando el sprite
  const icon = (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon icon-sm');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
  };

  // Estado
  let DATA = null;

  // ─── Fetch datos ──────────────────────────────────────────
  try {
    const res = await fetch('data/publications.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
  } catch (err) {
    console.error('No se pudieron cargar las publicaciones:', err);
    if (container) {
      container.replaceChildren(
        el('div', 'pub-error', 'No se pudieron cargar las publicaciones. Recarga la página.')
      );
    }
    return;
  }

  const PUBLICATIONS = DATA.publications;
  const TYPES = DATA.types;

  // ─── Counter en el header ─────────────────────────────────
  if (counterEl) {
    const { min, max } = getYearRange(PUBLICATIONS);
    counterEl.textContent = `${PUBLICATIONS.length} publicaciones · ${min}–${max}`;
  }

  // ─── Featured publications ────────────────────────────────
  function renderFeatured() {
    if (!featuredContainer) return;
    const featured = getFeatured(PUBLICATIONS, 3);
    featuredContainer.replaceChildren();

    featured.forEach((pub, idx) => {
      const colors = TYPES[pub.type] || TYPES["Otro"];
      const card = el('article', 'featured-card fade-in');
      card.style.transitionDelay = `${idx * 0.1}s`;
      card.tabIndex = 0;

      const header = el('div', 'featured-card-header');
      const badge = el('span', 'pub-badge', pub.type);
      badge.style.backgroundColor = colors.bg;
      badge.style.color = colors.text;
      header.appendChild(badge);
      header.appendChild(el('span', 'featured-year', pub.year));
      card.appendChild(header);

      card.appendChild(el('h4', 'featured-title', pub.title));

      if (pub.abstract) {
        card.appendChild(el('p', 'featured-abstract', pub.abstract));
      }

      if (pub.venue) {
        const meta = el('div', 'featured-meta');
        const venueSpan = el('span');
        venueSpan.appendChild(icon('i-landmark'));
        venueSpan.appendChild(document.createTextNode(` ${pub.venue}`));
        meta.appendChild(venueSpan);
        card.appendChild(meta);
      }

      featuredContainer.appendChild(card);
    });

    // Re-observe nuevas fade-in
    if (window.__animObserver) {
      featuredContainer.querySelectorAll('.fade-in').forEach(el => window.__animObserver.observe(el));
    }
  }

  // ─── Render principal ─────────────────────────────────────
  function renderPublications(pubs) {
    container.replaceChildren();

    if (pubs.length === 0) {
      noResults.hidden = false;
      return;
    }
    noResults.hidden = true;

    // Agrupar por año descendente
    const grouped = groupByYear(pubs);
    const sortedYears = sortYearsDesc(grouped);

    sortedYears.forEach(year => {
      const yearSection = el('div', 'pub-year-group fade-in visible');

      const yearHeader = el('h3', 'pub-year-header');
      yearHeader.appendChild(document.createTextNode(year));
      yearHeader.appendChild(el('span', 'count', `${grouped[year].length} publicaciones`));
      yearSection.appendChild(yearHeader);

      const cardsGrid = el('div', 'pub-cards-grid');

      grouped[year].forEach(pub => {
        const colors = TYPES[pub.type] || TYPES["Otro"];

        const card = el('article', 'pub-card');
        if (pub.featured) card.classList.add('is-featured');
        card.tabIndex = 0;

        // Header con badge
        const header = el('div', 'pub-card-header');
        const badge = el('span', 'pub-badge', pub.type);
        badge.style.backgroundColor = colors.bg;
        badge.style.color = colors.text;
        header.appendChild(badge);
        if (pub.featured) {
          header.appendChild(el('span', 'pub-star', '★'));
        }
        card.appendChild(header);

        // Título (textContent — XSS-safe)
        card.appendChild(el('h4', 'pub-title', pub.title));

        // Meta
        if (pub.venue || pub.coauthors) {
          const meta = el('div', 'pub-meta');
          if (pub.venue) {
            const venueSpan = el('span', 'pub-venue');
            venueSpan.appendChild(icon('i-landmark'));
            venueSpan.appendChild(document.createTextNode(` ${pub.venue}`));
            meta.appendChild(venueSpan);
          }
          if (pub.coauthors) {
            const authorSpan = el('span', 'pub-authors');
            authorSpan.appendChild(icon('i-users'));
            authorSpan.appendChild(document.createTextNode(` ${pub.coauthors}`));
            meta.appendChild(authorSpan);
          }
          card.appendChild(meta);
        }

        // DOI/URL link si existe
        if (pub.doi || pub.url) {
          const link = document.createElement('a');
          link.className = 'pub-link';
          link.href = pub.url || `https://doi.org/${pub.doi}`;
          link.target = '_blank';
          link.rel = 'noopener';
          link.textContent = pub.doi ? `DOI · ${pub.doi}` : 'Ver publicación →';
          card.appendChild(link);
        }

        cardsGrid.appendChild(card);
      });

      yearSection.appendChild(cardsGrid);
      container.appendChild(yearSection);
    });
  }

  // ─── Filtros ──────────────────────────────────────────────
  function renderFilters() {
    if (!filtersContainer) return;

    // Calcular conteos por tipo
    const counts = countByType(PUBLICATIONS);

    filtersContainer.replaceChildren();

    const filterTypes = ['Todos', ...Object.keys(TYPES).filter(t => counts[t])];

    filterTypes.forEach(type => {
      const btn = document.createElement('button');
      btn.className = 'pub-filter';
      btn.dataset.filter = type;
      btn.setAttribute('aria-pressed', type === 'Todos' ? 'true' : 'false');
      if (type === 'Todos') btn.classList.add('active');

      btn.appendChild(el('span', null, type));
      const count = type === 'Todos' ? PUBLICATIONS.length : counts[type];
      btn.appendChild(el('span', 'filter-count', count));

      btn.addEventListener('click', () => applyFilter(type, btn));
      filtersContainer.appendChild(btn);
    });
  }

  function applyFilter(type, btnEl) {
    document.querySelectorAll('.pub-filter').forEach(f => {
      f.classList.remove('active');
      f.setAttribute('aria-pressed', 'false');
    });
    btnEl.classList.add('active');
    btnEl.setAttribute('aria-pressed', 'true');

    const filtered = filterByType(PUBLICATIONS, type);

    container.style.opacity = '0';
    setTimeout(() => {
      renderPublications(filtered);
      container.style.opacity = '1';
    }, 250);
  }

  // ─── Init ─────────────────────────────────────────────────
  renderFilters();
  renderFeatured();
  renderPublications(PUBLICATIONS);
})();
