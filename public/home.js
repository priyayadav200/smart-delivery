/* SmartDelivery — Homepage JavaScript */

const API = '';
let allRestaurants = [];
let currentFilter = 'all';
let currentSort = 'rating';

// ===== STICKY NAV =====
const stickyNav = document.getElementById('stickyNav');
const hero = document.querySelector('.hero');
window.addEventListener('scroll', () => {
    if (window.scrollY > hero.offsetHeight - 60) {
        stickyNav.classList.add('show');
    } else {
        stickyNav.classList.remove('show');
    }
});

// ===== LOCATION =====
const locationSelect = document.getElementById('locationSelect');
const cityName = document.getElementById('cityName');
const stickyCity = document.getElementById('stickyCity');
const sectionCity = document.getElementById('sectionCity');

locationSelect.addEventListener('change', () => {
    const city = locationSelect.options[locationSelect.selectedIndex].text;
    cityName.textContent = city;
    stickyCity.textContent = city;
    sectionCity.textContent = city;
});

// ===== FETCH DATA =====
async function fetchRestaurants() {
    try {
        const res = await fetch(`${API}/api/restaurants`);
        allRestaurants = await res.json();
        renderAll();
        updateCount();
    } catch (e) {
        console.error('Failed to load restaurants:', e);
    }
}

async function fetchTrending() {
    try {
        const res = await fetch(`${API}/api/trending`);
        const data = await res.json();
        renderTrending(data.trending || []);
    } catch (e) {
        console.error('Failed to load trending:', e);
    }
}

// ===== RENDER RESTAURANT CARD =====
const foodImages = {
    pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=260&fit=crop',
    burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=260&fit=crop',
    indian: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=260&fit=crop',
    chinese: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=260&fit=crop',
    biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=260&fit=crop',
    pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=260&fit=crop',
    dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&h=260&fit=crop',
    momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&h=260&fit=crop',
    rolls: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=260&fit=crop',
    icecream: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400&h=260&fit=crop',
    punjabi: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=260&fit=crop',
    sushi: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=260&fit=crop',
    lebanese: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400&h=260&fit=crop',
    cafe: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=260&fit=crop'
};

function getImage(r) {
    return foodImages[r.image] || foodImages.indian;
}

function createCard(r, rank) {
    const card = document.createElement('a');
    card.href = '/order';
    card.className = 'rest-card';
    card.innerHTML = `
        <div class="rest-card-img">
            <img src="${getImage(r)}" alt="${r.name}" loading="lazy">
            <div class="rest-card-badge">${r.deliveryTime}</div>
            ${rank ? `<div class="rest-card-rank">${rank}</div>` : ''}
        </div>
        <div class="rest-card-body">
            <div class="rest-card-top">
                <div class="rest-card-name">${r.name}</div>
                <div class="rest-card-rating">
                    <svg viewBox="0 0 24 24" fill="#fff" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    ${r.rating}
                </div>
            </div>
            <div class="rest-card-cuisine">${r.cuisine}</div>
            <div class="rest-card-bottom">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                <span>${r.deliveryTime}</span>
                <span style="color:var(--border)">|</span>
                <span>${r.orders || 0} orders</span>
            </div>
        </div>
    `;
    return card;
}

// ===== RENDER SECTIONS =====
function renderTrending(items) {
    const grid = document.getElementById('trendingGrid');
    grid.innerHTML = '';
    items.slice(0, 6).forEach((r, i) => {
        grid.appendChild(createCard(r, i + 1));
    });
}

function renderAll() {
    const grid = document.getElementById('allGrid');
    grid.innerHTML = '';

    let filtered = allRestaurants;
    if (currentFilter !== 'all') {
        filtered = allRestaurants.filter(r =>
            r.cuisine.toLowerCase().includes(currentFilter) ||
            (r.image && r.image === currentFilter)
        );
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
        if (currentSort === 'rating') return b.rating - a.rating;
        if (currentSort === 'time') return a.deliveryTime - b.deliveryTime;
        if (currentSort === 'orders') return (b.totalOrders || 0) - (a.totalOrders || 0);
        return 0;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<p style="color:var(--text-muted);padding:40px 0;text-align:center;">No restaurants found for this category.</p>';
        return;
    }

    filtered.forEach(r => grid.appendChild(createCard(r)));
    updateCount(filtered.length);
}

function updateCount(n) {
    const count = n !== undefined ? n : allRestaurants.length;
    document.getElementById('restaurantCount').textContent = `${count} restaurants delivering to you`;
}

// ===== CATEGORY FILTERS =====
document.querySelectorAll('.cat-pill').forEach(pill => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        currentFilter = pill.dataset.filter;
        renderAll();
    });
});

// ===== SORT BUTTONS =====
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentSort = btn.dataset.sort;
        renderAll();
    });
});

// ===== SEARCH (Trie-powered) =====
function setupSearch(inputId, dropdownId) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    if (!input || !dropdown) return;

    let debounce;
    input.addEventListener('input', () => {
        clearTimeout(debounce);
        const q = input.value.trim();
        if (q.length < 2) { dropdown.classList.remove('show'); return; }
        debounce = setTimeout(async () => {
            try {
                const res = await fetch(`${API}/api/search?q=${encodeURIComponent(q)}`);
                const data = await res.json();
                renderSearchResults(dropdown, data.results || []);
            } catch (e) { dropdown.classList.remove('show'); }
        }, 200);
    });

    input.addEventListener('blur', () => {
        setTimeout(() => dropdown.classList.remove('show'), 200);
    });
    input.addEventListener('focus', () => {
        if (input.value.trim().length >= 2) input.dispatchEvent(new Event('input'));
    });
}

function renderSearchResults(dropdown, results) {
    if (results.length === 0) {
        dropdown.classList.remove('show');
        return;
    }
    dropdown.innerHTML = results.slice(0, 8).map(item => `
        <a href="/order" class="search-item">
            <div class="search-item-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF642D" stroke-width="2">
                    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
            </div>
            <div>
                <div class="search-item-name">${item}</div>
                <div class="search-item-sub">Restaurant / Cuisine / Dish</div>
            </div>
        </a>
    `).join('');
    dropdown.classList.add('show');
}

setupSearch('heroSearch', 'heroSearchDropdown');
setupSearch('stickySearchInput', 'stickySearchDropdown');

// ===== INIT =====
fetchRestaurants();
fetchTrending();
