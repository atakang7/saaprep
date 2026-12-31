const toggleBtn = document.getElementById('a11y-toggle-btn');
const closeBtn = document.getElementById('a11y-close-btn');
const resetBtn = document.getElementById('a11y-reset-btn');
const menu = document.getElementById('a11y-menu');
const optBtns = document.querySelectorAll('.a11y-opt-btn');

// Toggle Menu
toggleBtn?.addEventListener('click', () => {
  menu?.classList.toggle('hidden');
});

closeBtn?.addEventListener('click', () => {
  menu?.classList.add('hidden');
});

// Apply Preferences
function applySetting(type: string, val: string) {
  localStorage.setItem(`a11y_${type}`, val);

  if (type === 'font-size') {
    document.documentElement.style.fontSize = `${val}%`;
  } else if (type === 'font-family') {
    document.documentElement.setAttribute('data-font', val);
  } else if (type === 'theme') {
    document.documentElement.setAttribute('data-theme', val);
  }

  updateActiveState();
}

function updateActiveState() {
  optBtns.forEach(btn => {
    const type = btn.getAttribute('data-a11y-type');
    const val = btn.getAttribute('data-val');
    const stored = localStorage.getItem(`a11y_${type}`);

    const isDefault = !stored && (val === '100' || val === 'mono' || val === 'obsidian');
    if (stored === val || isDefault) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Event Listeners
optBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.getAttribute('data-a11y-type');
    const val = btn.getAttribute('data-val');
    if (type && val) {
      applySetting(type, val);
    }
  });
});

resetBtn?.addEventListener('click', () => {
  localStorage.removeItem('a11y_font-size');
  localStorage.removeItem('a11y_font-family');
  localStorage.removeItem('a11y_theme');
  document.documentElement.style.fontSize = '100%';
  document.documentElement.removeAttribute('data-font');
  document.documentElement.removeAttribute('data-theme');
  updateActiveState();
});

// Load Saved Preferences on Startup
const savedFontSize = localStorage.getItem('a11y_font-size');
const savedFontFamily = localStorage.getItem('a11y_font-family');
const savedTheme = localStorage.getItem('a11y_theme');

if (savedFontSize) document.documentElement.style.fontSize = `${savedFontSize}%`;
if (savedFontFamily) document.documentElement.setAttribute('data-font', savedFontFamily);
if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

updateActiveState();
