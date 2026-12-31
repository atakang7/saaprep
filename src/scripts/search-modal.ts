import Fuse from 'fuse.js';

let fuse: Fuse<any> | null = null;
let rawIndex: any[] = [];
let selectedIndex = -1;

const palette = document.getElementById('command-palette');
const backdrop = document.getElementById('cp-backdrop');
const input = document.getElementById('cp-input') as HTMLInputElement;
const resultsContainer = document.getElementById('cp-results');
const suggestions = document.getElementById('cp-default-suggestions');
const searchUrl = palette?.getAttribute('data-search-url') || '/api/search.json';

async function initFuse() {
  if (fuse) return;
  try {
    const res = await fetch(searchUrl);
    rawIndex = await res.json();

    fuse = new Fuse(rawIndex, {
      keys: [
        { name: 'title', weight: 0.5 },
        { name: 'tags', weight: 0.2 },
        { name: 'description', weight: 0.2 },
        { name: 'content', weight: 0.1 }
      ],
      threshold: 0.35,
      includeMatches: true,
      minMatchCharLength: 2
    });
  } catch (err) {
    console.error('Failed to initialize search engine:', err);
  }
}

function openPalette() {
  palette?.classList.remove('hidden');
  palette?.setAttribute('aria-expanded', 'true');
  input?.focus();
  initFuse();
}

function closePalette() {
  palette?.classList.add('hidden');
  palette?.setAttribute('aria-expanded', 'false');
  if (input) input.value = '';
  selectedIndex = -1;
  if (suggestions) suggestions.style.display = 'block';
  renderEmptyState();
}

function renderEmptyState() {
  if (suggestions) suggestions.style.display = 'block';
  const dynamicResults = document.getElementById('cp-dynamic-results');
  if (dynamicResults) dynamicResults.remove();
}

function highlightMatches(text: string, matches: any[]) {
  if (!matches || matches.length === 0) return text;
  // Simple slice highlight for title
  return text;
}

function escapeHtml(value: string) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderResults(results: any[]) {
  if (suggestions) suggestions.style.display = 'none';

  let existingDynamic = document.getElementById('cp-dynamic-results');
  if (existingDynamic) existingDynamic.remove();

  const dynamicDiv = document.createElement('div');
  dynamicDiv.id = 'cp-dynamic-results';

  if (results.length === 0) {
    dynamicDiv.innerHTML = `<div class="cp-no-results">No exam topics or services found. Try another term.</div>`;
    resultsContainer?.appendChild(dynamicDiv);
    return;
  }

  // Group results by type
  const grouped: Record<string, any[]> = {};
  results.forEach(res => {
    const type = res.item.type || 'Other';
    if (!grouped[type]) grouped[type] = [];
    grouped[type].push(res.item);
  });

  let html = '';
  let itemIndex = 0;
  Object.keys(grouped).forEach(groupName => {
    html += `<div class="cp-section-title">${groupName.toUpperCase()}S</div>`;
    grouped[groupName].forEach(item => {
      const badgeClass = item.type === 'Service' ? 'badge-security' : 'badge-network';
      html += `
        <a href="${escapeHtml(item.url)}" class="cp-item cp-selectable" data-cp-index="${itemIndex}">
          <span class="cp-item-badge ${badgeClass}">${escapeHtml(item.type)}</span>
          <span class="cp-item-title">${escapeHtml(item.title)}</span>
          <span class="cp-item-desc">${escapeHtml(item.description)}</span>
        </a>
      `;
      itemIndex += 1;
    });
  });

  dynamicDiv.innerHTML = html;
  resultsContainer?.appendChild(dynamicDiv);

  selectedIndex = itemIndex > 0 ? 0 : -1;
  dynamicDiv.querySelectorAll('.cp-selectable').forEach((item) => {
    item.addEventListener('mouseenter', () => {
      selectedIndex = Number((item as HTMLElement).dataset.cpIndex || 0);
      updateSelection();
    });
  });
  updateSelection();
}

function updateSelection() {
  const items = document.querySelectorAll('.cp-selectable');
  items.forEach((item, idx) => {
    if (idx === selectedIndex) {
      item.classList.add('active');
      item.scrollIntoView({ block: 'nearest' });
    } else {
      item.classList.remove('active');
    }
  });
}

// Event Listeners
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    if (palette?.classList.contains('hidden')) {
      openPalette();
    } else {
      closePalette();
    }
  }

  if (palette?.classList.contains('hidden')) return;

  if (e.key === 'Escape') {
    closePalette();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    const items = document.querySelectorAll('.cp-selectable');
    if (items.length > 0) {
      selectedIndex = (selectedIndex + 1) % items.length;
      updateSelection();
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    const items = document.querySelectorAll('.cp-selectable');
    if (items.length > 0) {
      selectedIndex = (selectedIndex - 1 + items.length) % items.length;
      updateSelection();
    }
  } else if (e.key === 'Enter') {
    const items = document.querySelectorAll('.cp-selectable');
    if (items.length > 0) {
      e.preventDefault();
      const targetIndex = selectedIndex >= 0 && selectedIndex < items.length ? selectedIndex : 0;
      (items[targetIndex] as HTMLAnchorElement).click();
    }
  }
});

backdrop?.addEventListener('click', closePalette);

// Global trigger for open button
window.addEventListener('open-search-modal', openPalette);

let searchDebounce: any;
input?.addEventListener('input', (e) => {
  const q = (e.target as HTMLInputElement).value.trim();
  clearTimeout(searchDebounce);

  if (!q) {
    renderEmptyState();
    return;
  }

  searchDebounce = setTimeout(() => {
    if (fuse) {
      const searchResults = fuse.search(q, { limit: 12 });
      renderResults(searchResults);
    }
  }, 100);
});
