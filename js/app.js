// Application Principale - Grammaire Progressive du Français (B2/C1/C2)

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderStats();
  renderFilters();
  renderModules();
  initSearch();
});

// ==========================================
// 1. GESTION DU THÈME (LIGHT / DARK)
// ==========================================
function initTheme() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('french_grammar_theme') || 'dark';
  
  applyTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem('french_grammar_theme', newTheme);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.querySelector('#themeToggleBtn i');
  if (icon) {
    if (theme === 'light') {
      icon.className = 'fa-solid fa-moon';
      icon.setAttribute('title', 'Passer en mode sombre');
    } else {
      icon.className = 'fa-solid fa-sun';
      icon.setAttribute('title', 'Passer en mode clair');
    }
  }
}

// ==========================================
// 2. STATISTIQUES GLOBALES
// ==========================================
function renderStats() {
  const totalTopics = COURS_DATA.sections.reduce((acc, sec) => acc + sec.topics.length, 0);
  const totalSections = COURS_DATA.sections.length;
  
  const topicsCountEl = document.getElementById('totalTopicsCount');
  const sectionsCountEl = document.getElementById('totalSectionsCount');

  if (topicsCountEl) topicsCountEl.textContent = totalTopics;
  if (sectionsCountEl) sectionsCountEl.textContent = totalSections;
}

// ==========================================
// 3. FILTRES PAR SECTION (CHIPS)
// ==========================================
let currentFilter = 'all';

function renderFilters() {
  const container = document.getElementById('sectionFilters');
  if (!container) return;

  const totalTopics = COURS_DATA.sections.reduce((acc, sec) => acc + sec.topics.length, 0);

  let html = `
    <button class="filter-chip active" data-filter="all" id="filter-all">
      <i class="fa-solid fa-layer-group"></i>
      <span>Tous les chapitres</span>
      <span class="filter-chip-count">${totalTopics}</span>
    </button>
  `;

  COURS_DATA.sections.forEach(section => {
    html += `
      <button class="filter-chip" data-filter="${section.id}">
        <i class="fa-solid ${section.icon}"></i>
        <span>${section.code}. ${section.title}</span>
        <span class="filter-chip-count">${section.topics.length}</span>
      </button>
    `;
  });

  container.innerHTML = html;

  // Écouteurs de clic
  container.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const chip = e.currentTarget;
      container.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.getAttribute('data-filter');
      applyFiltersAndSearch();
    });
  });
}

// ==========================================
// 4. RENDU DES MODULES ET LEÇONS
// ==========================================
function renderModules(filteredSections = COURS_DATA.sections) {
  const container = document.getElementById('modulesContainer');
  const noResultsBox = document.getElementById('noResultsBox');
  if (!container) return;

  if (filteredSections.length === 0) {
    container.innerHTML = '';
    if (noResultsBox) noResultsBox.classList.add('active');
    return;
  }

  if (noResultsBox) noResultsBox.classList.remove('active');

  let html = '';

  filteredSections.forEach(section => {
    if (!section.topics || section.topics.length === 0) return;

    html += `
      <section class="module-card" id="${section.id}">
        <div class="module-header">
          <div class="module-header-left">
            <div class="module-code-badge">${section.code}</div>
            <div class="module-heading-group">
              <h2>
                <i class="fa-solid ${section.icon}" style="font-size: 1.1rem; color: var(--french-gold);"></i>
                ${section.title}
              </h2>
              <p>${section.subtitle}</p>
            </div>
          </div>
          <span class="module-count-badge">${section.topics.length} sujet${section.topics.length > 1 ? 's' : ''}</span>
        </div>

        <div class="topics-grid">
          ${section.topics.map(topic => renderTopicCard(topic, section)).join('')}
        </div>
      </section>
    `;
  });

  container.innerHTML = html;
}

function renderTopicCard(topic, section) {
  const isReady = topic.status === 'ready';
  const isReview = topic.status === 'review';
  
  let statusBadge = '';
  let actionText = '';
  let cardClass = 'topic-card';

  if (isReady) {
    statusBadge = `<span class="topic-status-tag ready"><i class="fa-solid fa-circle-check"></i> Prêt</span>`;
    actionText = `Étudier <i class="fa-solid fa-arrow-right"></i>`;
    cardClass += ' status-ready';
  } else if (isReview) {
    statusBadge = `<span class="topic-status-tag review"><i class="fa-solid fa-star"></i> Bilan</span>`;
    actionText = 'À venir';
    cardClass += ' status-unavailable';
  } else {
    statusBadge = `<span class="topic-status-tag planned"><i class="fa-regular fa-clock"></i> Au programme</span>`;
    actionText = 'À venir';
    cardClass += ' status-unavailable';
  }

  // Seules les fiches « ready » ont une page : les autres cartes ne sont pas des liens
  const tag = isReady ? 'a' : 'div';
  const href = isReady ? ` href="${topic.url}"` : '';

  return `
    <${tag}${href} class="${cardClass}" title="${escapeHtml(topic.title)} - ${escapeHtml(topic.subtitle)}">
      <div>
        <div class="topic-card-top">
          <span class="topic-index-badge">${topic.num}</span>
          ${statusBadge}
        </div>

        <div class="topic-card-body">
          <h3 class="topic-title">${escapeHtml(topic.title)}</h3>
          <p class="topic-subtitle">${escapeHtml(topic.subtitle)}</p>
        </div>
      </div>

      <div class="topic-card-footer">
        <span class="topic-page-number">
          <i class="fa-solid fa-book-bookmark"></i> Page ${topic.page}
        </span>
        <span class="topic-action-link">
          ${actionText}
        </span>
      </div>
    </${tag}>
  `;
}

// ==========================================
// 5. RECHERCHE EN TEMPS RÉEL
// ==========================================
function initSearch() {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClearBtn');

  if (!searchInput) return;

  searchInput.addEventListener('input', () => {
    if (searchInput.value.trim().length > 0) {
      clearBtn.classList.add('active');
    } else {
      clearBtn.classList.remove('active');
    }
    applyFiltersAndSearch();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.classList.remove('active');
      searchInput.focus();
      applyFiltersAndSearch();
    });
  }
}

// Ignore la casse, les accents et les ligatures (« negation » trouve « négation »)
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/’/g, "'");
}

// Une page comme « 46-48 » ou « 28/30 » couvre toutes les pages de l'intervalle
function coversPage(topicPage, page) {
  const [first, last = first] = topicPage.split(/[-/]/).map(Number);
  return page >= first && page <= last;
}

function applyFiltersAndSearch() {
  const searchInput = document.getElementById('searchInput');
  const query = searchInput ? normalizeText(searchInput.value.trim()) : '';
  const pageQuery = query.match(/^p(?:age|\.)?\s*(\d+)$/); // « p. 10 », « page 10 »

  let filtered = COURS_DATA.sections.map(section => {
    // Filtrer par chip de section d'abord
    if (currentFilter !== 'all' && section.id !== currentFilter) {
      return null;
    }

    // Filtrer par terme de recherche
    if (!query) {
      return section;
    }

    const matchingTopics = section.topics.filter(topic => {
      if (pageQuery) return coversPage(topic.page, Number(pageQuery[1]));

      const matchTitle = normalizeText(topic.title).includes(query);
      const matchSubtitle = normalizeText(topic.subtitle).includes(query);
      const matchPage = topic.page.toLowerCase().includes(query);
      const matchTags = topic.tags && topic.tags.some(t => normalizeText(t).includes(query));
      const matchNum = topic.num.toString().toLowerCase().includes(query);

      return matchTitle || matchSubtitle || matchPage || matchTags || matchNum;
    });

    if (matchingTopics.length > 0) {
      return {
        ...section,
        topics: matchingTopics
      };
    }

    return null;
  }).filter(Boolean);

  renderModules(filtered);
}

// Fonction utilitaire de sécurité HTML
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
