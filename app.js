const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api' 
  : 'https://tastex.de/api';

const ALLERGENS = [
  { id: 1, de: 'Gluten', tr: 'Gluten', en: 'Gluten', ar: 'الغلوتين' },
  { id: 2, de: 'Krebstiere', tr: 'Kabuklu Deniz Ürünleri', en: 'Crustaceans', ar: 'القشريات' },
  { id: 3, de: 'Eier', tr: 'Yumurta', en: 'Eggs', ar: 'البيض' },
  { id: 4, de: 'Fisch', tr: 'Balık', en: 'Fish', ar: 'السمك' },
  { id: 5, de: 'Erdnüsse', tr: 'Fıstık', en: 'Peanuts', ar: 'الفول السوداني' },
  { id: 6, de: 'Soja', tr: 'Soya', en: 'Soy', ar: 'الصويا' },
  { id: 7, de: 'Milch/Laktose', tr: 'Süt/Laktoz', en: 'Milk/Lactose', ar: 'الحليب/اللاكتوز' },
  { id: 8, de: 'Schalenfrüchte', tr: 'Kabuklu Yemişler', en: 'Tree Nuts', ar: 'المكسرات' },
  { id: 9, de: 'Sellerie', tr: 'Kereviz', en: 'Celery', ar: 'الكرفس' },
  { id: 10, de: 'Senf', tr: 'Hardal', en: 'Mustard', ar: 'الخردل' },
  { id: 11, de: 'Sesam', tr: 'Susam', en: 'Sesame', ar: 'السمسم' },
  { id: 12, de: 'Sulfite', tr: 'Sülfitler', en: 'Sulfites', ar: 'الكبريتات' },
  { id: 13, de: 'Lupinen', tr: 'Acı Bakla', en: 'Lupin', ar: 'الترمس' },
  { id: 14, de: 'Weichtiere', tr: 'Yumuşakçalar', en: 'Molluscs', ar: 'الرخويات' }
];

const TRANSLATIONS = {
  de: {
    all: 'Alle',
    search_placeholder: 'Menü durchsuchen...',
    allergen_filter: 'Allergen Filter',
    select_allergens: 'Allergene auswählen',
    apply: 'Anwenden',
    calories: 'Kalorien',
    protein: 'Protein',
    carbs: 'Kohlenhydrate',
    fat: 'Fett',
    special: 'Spezial',
    no_items: 'Keine Artikel gefunden'
  },
  tr: {
    all: 'Tümü',
    search_placeholder: 'Menüde ara...',
    allergen_filter: 'Alerjen Filtresi',
    select_allergens: 'Alerjenleri Seçin',
    apply: 'Uygula',
    calories: 'Kalori',
    protein: 'Protein',
    carbs: 'Karbonhidrat',
    fat: 'Yağ',
    special: 'Özel',
    no_items: 'Ürün bulunamadı'
  },
  en: {
    all: 'All',
    search_placeholder: 'Search menu...',
    allergen_filter: 'Allergen Filter',
    select_allergens: 'Select Allergens to Avoid',
    apply: 'Apply',
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    special: 'Special',
    no_items: 'No items found'
  },
  ar: {
    all: 'الكل',
    search_placeholder: 'ابحث في القائمة...',
    allergen_filter: 'مرشح المواد المسببة للحساسية',
    select_allergens: 'اختر المواد المسببة للحساسية',
    apply: 'تطبيق',
    calories: 'سعرات حرارية',
    protein: 'بروتين',
    carbs: 'كربوهيدرات',
    fat: 'دهون',
    special: 'خاص',
    no_items: 'لم يتم العثور على عناصر'
  }
};

let state = {
  restaurant: null,
  categories: [],
  menuItems: [],
  currentLang: 'de',
  selectedCategory: 'all',
  selectedAllergens: new Set(),
  searchQuery: ''
};

function getUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split('/');
  const slug = pathParts[pathParts.indexOf('m') + 1] || 'demo';
  const tableNumber = params.get('t') || null;
  const lang = params.get('lang') || 'de';
  return { slug, tableNumber, lang };
}

function t(key) {
  return TRANSLATIONS[state.currentLang]?.[key] || key;
}

function updateTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}

function getName(obj) {
  return obj?.[state.currentLang] || obj?.de || '';
}

async function fetchMenuData() {
  const { slug, tableNumber } = getUrlParams();
  const url = `${API_BASE}/public/${slug}${tableNumber ? `?t=${tableNumber}` : ''}`;
  
  try {
    const response = await fetch(url);
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message);
    }
    
    state.restaurant = result.data.restaurant;
    state.categories = result.data.categories;
    state.menuItems = result.data.menuItems;
    state.currentLang = result.data.restaurant.defaultLang || 'de';
    
    return result.data;
  } catch (error) {
    console.error('Failed to fetch menu:', error);
    throw error;
  }
}

function renderHeader() {
  const nameEl = document.getElementById('restaurant-name');
  const logoEl = document.getElementById('restaurant-logo');
  
  nameEl.textContent = state.restaurant.name;
  
  if (state.restaurant.logo) {
    logoEl.src = state.restaurant.logo;
    logoEl.alt = state.restaurant.name;
    logoEl.classList.remove('hidden');
  }
  
  if (state.restaurant.primaryColor) {
    document.documentElement.style.setProperty('--primary', state.restaurant.primaryColor);
  }
  
  const langBtns = document.querySelectorAll('.lang-btn');
  langBtns.forEach(btn => {
    const lang = btn.getAttribute('data-lang');
    if (!state.restaurant.activeLangs.includes(lang)) {
      btn.style.display = 'none';
    }
    if (lang === state.currentLang) {
      btn.classList.add('active');
    }
  });
}

function renderAllergenPanel() {
  const list = document.getElementById('allergen-list');
  list.innerHTML = ALLERGENS.map(allergen => `
    <div class="allergen-item ${state.selectedAllergens.has(allergen.id) ? 'active' : ''}" data-id="${allergen.id}">
      <input type="checkbox" class="allergen-checkbox" ${state.selectedAllergens.has(allergen.id) ? 'checked' : ''}>
      <span>${getName(allergen)}</span>
    </div>
  `).join('');
  
  list.querySelectorAll('.allergen-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.getAttribute('data-id'));
      if (state.selectedAllergens.has(id)) {
        state.selectedAllergens.delete(id);
      } else {
        state.selectedAllergens.add(id);
      }
      renderAllergenPanel();
      renderMenu();
    });
  });
}

function renderCategories() {
  const container = document.querySelector('.category-filter');
  const allBtn = container.querySelector('[data-category="all"]');
  allBtn.textContent = t('all');
  
  state.categories.forEach(category => {
    const btn = document.createElement('button');
    btn.className = 'category-btn';
    btn.setAttribute('data-category', category._id);
    btn.textContent = `${category.icon || ''} ${getName(category.name)}`.trim();
    
    btn.addEventListener('click', () => {
      state.selectedCategory = category._id;
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenu();
    });
    
    container.appendChild(btn);
  });
}

function hasAllergenConflict(item) {
  if (!item.allergens || item.allergens.length === 0) return false;
  return item.allergens.some(a => state.selectedAllergens.has(a));
}

function renderMenu() {
  const container = document.getElementById('menu-container');
  
  let filtered = state.menuItems.filter(item => {
    if (state.selectedCategory !== 'all' && item.categoryId._id !== state.selectedCategory) {
      return false;
    }
    
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase();
      const name = getName(item.name).toLowerCase();
      const desc = getName(item.description).toLowerCase();
      if (!name.includes(query) && !desc.includes(query)) {
        return false;
      }
    }
    
    return true;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">${t('no_items')}</p>`;
    return;
  }
  
  container.innerHTML = filtered.map(item => {
    const isDimmed = hasAllergenConflict(item);
    const allergenBadges = item.allergens?.map(id => {
      const allergen = ALLERGENS.find(a => a.id === id);
      return allergen ? `<span class="allergen-badge">${getName(allergen)}</span>` : '';
    }).join('') || '';
    
    return `
      <div class="menu-item ${isDimmed ? 'dimmed' : ''}" data-id="${item._id}">
        ${item.isSpecial ? `<div class="special-badge">${t('special')}</div>` : ''}
        <img 
          src="${item.image || 'https://via.placeholder.com/400x300/1a1a1a/ffffff?text=No+Image'}" 
          alt="${getName(item.name)}"
          class="menu-item-image"
          loading="lazy"
          onerror="this.src='https://via.placeholder.com/400x300/1a1a1a/ffffff?text=🍽️'"
        >
        <div class="menu-item-content">
          <div class="menu-item-header">
            <h3 class="menu-item-name">${getName(item.name)}</h3>
            <span class="menu-item-price">€${item.price.toFixed(2)}</span>
          </div>
          <p class="menu-item-description">${getName(item.description)}</p>
          ${allergenBadges ? `<div class="allergen-badges">${allergenBadges}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
  
  container.querySelectorAll('.menu-item').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-id');
      const item = state.menuItems.find(i => i._id === id);
      if (item) openModal(item);
    });
  });
}

function openModal(item) {
  const modal = document.getElementById('item-modal');
  const body = document.getElementById('modal-body');
  
  const hasLayers = item.layers && item.layers.length > 0;
  const allergenBadges = item.allergens?.map(id => {
    const allergen = ALLERGENS.find(a => a.id === id);
    return allergen ? `<span class="allergen-badge">${getName(allergen)}</span>` : '';
  }).join('') || '';
  
  body.innerHTML = `
    ${hasLayers ? `
      <div class="layer-animation-container">
        <div class="layer-stack" id="layer-stack"></div>
      </div>
    ` : `
      <img 
        src="${item.image || 'https://via.placeholder.com/600x400/1a1a1a/ffffff?text=No+Image'}" 
        style="width: 100%; height: 300px; object-fit: cover; border-radius: 12px 12px 0 0;"
        alt="${getName(item.name)}"
      >
    `}
    <div class="modal-item-details">
      <h2 class="modal-item-name">${getName(item.name)}</h2>
      <div class="modal-item-price">€${item.price.toFixed(2)}</div>
      <p class="modal-item-description">${getName(item.description)}</p>
      
      ${allergenBadges ? `
        <div style="margin-top: 1rem;">
          <strong style="display: block; margin-bottom: 0.5rem;">${t('allergen_filter')}:</strong>
          <div class="allergen-badges">${allergenBadges}</div>
        </div>
      ` : ''}
      
      ${item.nutrition && (item.nutrition.calories || item.nutrition.protein || item.nutrition.carbs || item.nutrition.fat) ? `
        <div class="nutrition-grid">
          <div class="nutrition-box">
            <span class="nutrition-value">${item.nutrition.calories || 0}</span>
            <span class="nutrition-label">${t('calories')}</span>
          </div>
          <div class="nutrition-box">
            <span class="nutrition-value">${item.nutrition.protein || 0}g</span>
            <span class="nutrition-label">${t('protein')}</span>
          </div>
          <div class="nutrition-box">
            <span class="nutrition-value">${item.nutrition.carbs || 0}g</span>
            <span class="nutrition-label">${t('carbs')}</span>
          </div>
          <div class="nutrition-box">
            <span class="nutrition-value">${item.nutrition.fat || 0}g</span>
            <span class="nutrition-label">${t('fat')}</span>
          </div>
        </div>
      ` : ''}
    </div>
  `;
  
  modal.classList.remove('hidden');
  
  if (hasLayers) {
    setTimeout(() => initLayerAnimation(item.layers), 100);
  }
}

function initLayerAnimation(layers) {
  const stack = document.getElementById('layer-stack');
  if (!stack) return;
  
  const sortedLayers = [...layers].sort((a, b) => a.position - b.position);
  
  stack.innerHTML = sortedLayers.map((layer, index) => `
    <div class="layer" data-index="${index}" style="z-index: ${index};">
      <img src="${layer.image}" alt="${getName(layer.label)}" loading="lazy">
    </div>
  `).join('');
  
  const layerElements = stack.querySelectorAll('.layer');
  
  setTimeout(() => {
    layerElements.forEach((layer, index) => {
      setTimeout(() => {
        layer.classList.add('visible');
        applyFloatAnimation(layer, index);
      }, index * 140);
    });
  }, 400);
  
  layerElements.forEach(layer => {
    layer.addEventListener('click', () => {
      const isHighlighted = layer.classList.contains('highlighted');
      
      layerElements.forEach(l => {
        l.classList.remove('highlighted', 'dimmed');
      });
      
      if (!isHighlighted) {
        layer.classList.add('highlighted');
        layerElements.forEach(l => {
          if (l !== layer) l.classList.add('dimmed');
        });
      }
    });
  });
}

function applyFloatAnimation(element, index) {
  const duration = 3000 + (index * 500);
  const amplitude = 8 + (index * 2);
  
  let start = null;
  
  function animate(timestamp) {
    if (!start) start = timestamp;
    const progress = (timestamp - start) / duration;
    
    const y = Math.sin(progress * Math.PI * 2) * amplitude;
    element.style.transform = `translateY(${y}px)`;
    
    requestAnimationFrame(animate);
  }
  
  requestAnimationFrame(animate);
}

function closeModal() {
  document.getElementById('item-modal').classList.add('hidden');
}

function init() {
  const { lang } = getUrlParams();
  state.currentLang = lang;
  
  document.getElementById('loading').classList.remove('hidden');
  
  fetchMenuData()
    .then(() => {
      document.getElementById('loading').classList.add('hidden');
      document.getElementById('menu-container').classList.remove('hidden');
      
      renderHeader();
      renderAllergenPanel();
      renderCategories();
      renderMenu();
      updateTranslations();
    })
    .catch(error => {
      document.getElementById('loading').classList.add('hidden');
      const errorEl = document.getElementById('error');
      errorEl.textContent = `Error: ${error.message}`;
      errorEl.classList.remove('hidden');
    });
  
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      state.currentLang = lang;
      
      document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      updateTranslations();
      renderCategories();
      renderMenu();
      renderAllergenPanel();
    });
  });
  
  document.getElementById('allergen-toggle-btn').addEventListener('click', () => {
    document.getElementById('allergen-panel').classList.remove('hidden');
  });
  
  document.getElementById('allergen-close').addEventListener('click', () => {
    document.getElementById('allergen-panel').classList.add('hidden');
  });
  
  document.getElementById('allergen-panel').addEventListener('click', (e) => {
    if (e.target.id === 'allergen-panel') {
      document.getElementById('allergen-panel').classList.add('hidden');
    }
  });
  
  document.querySelector('.category-btn[data-category="all"]').addEventListener('click', () => {
    state.selectedCategory = 'all';
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.category-btn[data-category="all"]').classList.add('active');
    renderMenu();
  });
  
  document.getElementById('search-input').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderMenu();
  });
  
  document.querySelector('.modal-close').addEventListener('click', closeModal);
  document.querySelector('.modal-overlay').addEventListener('click', closeModal);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js')
    .then(reg => console.log('Service Worker registered'))
    .catch(err => console.error('Service Worker registration failed:', err));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
