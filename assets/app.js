// EcoSteps App – all client-side, no backend required.
// Data stored in localStorage under the 'ecosteps' key.

const storeKey = 'ecosteps_v1';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const now = new Date();

const defaultData = {
  challenges: [
    { id: 'c1', title: 'Bring a reusable bottle', desc: 'Skip single-use plastic today.', icon: '💧', done: false },
    { id: 'c2', title: 'Meat-free meal', desc: 'Choose a plant-forward option.', icon: '🥗', done: false },
    { id: 'c3', title: 'Short shower', desc: 'Keep it under 5 minutes.', icon: '🚿', done: false },
    { id: 'c4', title: 'Unplug devices', desc: 'Reduce vampire power.', icon: '🔌', done: false },
    { id: 'c5', title: 'Walk or bike', desc: 'Replace a short car trip.', icon: '🚲', done: false },
    { id: 'c6', title: 'Sort your recycling', desc: 'Rinse, sort, and recycle properly.', icon: '♻️', done: false },
  ],
  streak: 0,
  lastCompletionDate: null,
  badges: [],
  tips: [
    { id: 't1', title: 'Carry a tote bag', category: 'zero-waste', text: 'Reduce single-use bags when shopping.' },
    { id: 't2', title: 'LED bulbs', category: 'energy', text: 'LEDs use up to 75% less energy.' },
    { id: 't3', title: 'Carpool day', category: 'transport', text: 'Share rides to cut emissions.' },
    { id: 't4', title: 'Buy local', category: 'shopping', text: 'Support nearby producers and cut transport impact.' },
    { id: 't5', title: 'Compost scraps', category: 'zero-waste', text: 'Divert organics from landfill.' },
    { id: 't6', title: 'Air-dry laundry', category: 'energy', text: 'Skip the dryer when possible.' },
  ],
  posts: [
    { id: 'p1', name: 'Aisha', message: 'Switched to a safety razor—no more plastic!', likes: 6, createdAt: Date.now() - 86400000 },
    { id: 'p2', name: 'Leo', message: 'Our office has a bike-to-work Friday now 🚲', likes: 9, createdAt: Date.now() - 43200000 },
  ],
  market: [
    { id: 'm1', title: 'Bamboo Toothbrush', price: 4.5, tag: 'Zero Waste', alt: 'DIY: Wooden handle with replaceable heads' },
    { id: 'm2', title: 'Beeswax Wraps', price: 12.0, tag: 'Kitchen', alt: 'DIY: Cotton fabric + beeswax coating' },
    { id: 'm3', title: 'Compost Bin', price: 29.0, tag: 'Home', alt: 'DIY: Upcycle a lidded container with air holes' },
  ],
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey));
    if (!saved) return structuredClone(defaultData);
    // Merge defaults to allow upgrading schema
    return { ...structuredClone(defaultData), ...saved };
  } catch (e) {
    console.warn('Resetting storage due to parse error', e);
    return structuredClone(defaultData);
  }
}

function save(data) {
  localStorage.setItem(storeKey, JSON.stringify(data));
}

let state = load();

function byId(id) { return document.getElementById(id); }

function renderNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

// Challenges
function renderChallenges() {
  const ul = byId('challengeList');
  const total = state.challenges.length;
  const completed = state.challenges.filter(c => c.done).length;
  byId('totalCount').textContent = String(total);
  byId('completedCount').textContent = String(completed);
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  byId('progressBar').style.width = pct + '%';

  ul.innerHTML = '';
  state.challenges.forEach(c => {
    const li = document.createElement('li');
    li.className = 'card';
    li.innerHTML = `
      <h3>${c.icon} ${c.title}</h3>
      <p>${c.desc}</p>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn ${c.done ? 'btn-outline' : 'btn-primary'}" data-action="toggle" data-id="${c.id}">${c.done ? 'Completed' : 'Mark Done'}</button>
        <button class="btn btn-ghost" data-action="skip" data-id="${c.id}">Skip</button>
      </div>
    `;
    ul.appendChild(li);
  });

  ul.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (!id || !action) return;

    if (action === 'toggle') {
      const c = state.challenges.find(x => x.id === id);
      c.done = !c.done;
      // Streak logic: if all completed today, increment streak once per day
      const allDone = state.challenges.every(ch => ch.done);
      const today = new Date().toDateString();
      if (allDone) {
        if (state.lastCompletionDate !== today) {
          // check if yesterday was last completion -> increment, else reset to 1
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          state.streak = state.lastCompletionDate === yesterday ? state.streak + 1 : 1;
          state.lastCompletionDate = today;
        }
      }
      updateBadges();
      save(state);
      renderChallenges();
      renderBadges();
    }
    if (action === 'skip') {
      // rotate challenge for variety
      const idx = state.challenges.findIndex(x => x.id === id);
      if (idx > -1) {
        state.challenges.splice(idx, 1);
        const newId = 'c' + Math.random().toString(36).slice(2, 7);
        state.challenges.push({ id: newId, title: 'Refill a bottle', desc: 'Top up your reusable bottle.', icon: '🫗', done: false });
        save(state);
        renderChallenges();
      }
    }
  }, { once: true });
}

function updateBadges() {
  const completed = state.challenges.filter(c => c.done).length;
  const badges = new Set(state.badges);
  if (completed >= 3) badges.add('Starter Sprout');
  if (completed >= 5) badges.add('Green Guardian');
  if (state.streak >= 3) badges.add('Streak Seeker');
  if (state.streak >= 7) badges.add('Eco Champion');
  state.badges = Array.from(badges);
}

function renderBadges() {
  const row = byId('badgeRow');
  row.innerHTML = '';
  state.badges.forEach(b => {
    const el = document.createElement('span');
    el.className = 'badge';
    const icon = b.includes('Champion') ? '🏆' : b.includes('Guardian') ? '🛡️' : '🌱';
    el.textContent = `${icon} ${b}`;
    row.appendChild(el);
  });
  byId('streak').textContent = String(state.streak);
}

// Tips & Guides
function renderTips(category = 'all') {
  const list = byId('tipsList');
  list.innerHTML = '';
  const tips = state.tips.filter(t => category === 'all' ? true : t.category === category);
  tips.forEach(t => {
    const li = document.createElement('li');
    li.className = 'card';
    const catIcon = t.category === 'zero-waste' ? '🌿' : t.category === 'energy' ? '⚡' : t.category === 'transport' ? '🚌' : '🛍️';
    li.innerHTML = `
      <h3>${catIcon} ${t.title}</h3>
      <p>${t.text}</p>
      <div class="tip-meta"><span class="pill">${t.category}</span></div>
    `;
    list.appendChild(li);
  });
}

function setupTipFilters() {
  const chips = $$('.chip-row .chip');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    renderTips(chip.dataset.category);
  }));
}

// Eco Calculator
function ecoScore(input) {
  // Very simple heuristic score (lower is better). Returns {score, tier, advice}
  const { household, diet, commute, electricity } = input;
  let score = 0;
  // Household scaling
  score += Math.max(0, (electricity / Math.max(1, household)) / 50); // 200 kWh per person -> ~4 points
  // Diet
  const dietMap = { 'high-meat': 6, 'moderate-meat': 4, 'low-meat': 3, 'vegetarian': 2, 'vegan': 1 };
  score += dietMap[diet] ?? 4;
  // Commute
  const commuteMap = { 'car': 6, 'mixed': 4, 'public': 3, 'bike-walk': 1, 'remote': 0 };
  score += commuteMap[commute] ?? 3;

  // Tiers
  let tier = 'Explorer';
  if (score <= 6) tier = 'Eco Ace';
  else if (score <= 9) tier = 'Green Builder';
  else if (score <= 12) tier = 'Conscious Mover';

  const advice = [];
  if ((electricity / Math.max(1, household)) > 250) advice.push('Consider LED bulbs and efficient appliances.');
  if (diet === 'high-meat' || diet === 'moderate-meat') advice.push('Try a meat‑free day twice a week to lower your footprint.');
  if (commute === 'car') advice.push('Carpool or combine errands to reduce solo trips.');
  if (commute === 'mixed') advice.push('Swap one car commute for transit or biking this week.');
  if (diet === 'vegan' || diet === 'vegetarian') advice.push('Great job on diet! Share recipes in the Community.');

  return { score: Math.round(score * 10) / 10, tier, advice };
}

function setupCalculator() {
  const form = byId('ecoForm');
  const out = byId('calcResult');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const input = {
      household: Number(data.household || 1),
      diet: data.diet,
      commute: data.commute,
      electricity: Number(data.electricity || 0),
    };
    const result = ecoScore(input);
    out.innerHTML = `
      <div class="card" role="status">
        <h3>Result: <span style="color:var(--green-700)">${result.tier}</span></h3>
        <p>Eco score: <strong>${result.score}</strong> (lower is better)</p>
        <ul>${result.advice.map(a => `<li>• ${a}</li>`).join('')}</ul>
      </div>
    `;
  });
  form.addEventListener('reset', () => {
    byId('calcResult').innerHTML = '';
  });
}

// Community
function renderPosts() {
  const list = byId('postsList');
  list.innerHTML = '';
  const posts = [...state.posts].sort((a,b) => b.createdAt - a.createdAt);
  posts.forEach(p => {
    const li = document.createElement('li');
    li.className = 'post';
    li.innerHTML = `
      <div class="post-head">
        <span class="author">${p.name}</span>
        <div class="actions">
          <button class="btn btn-ghost" data-action="like" data-id="${p.id}">👍 ${p.likes}</button>
          <button class="btn btn-ghost" data-action="remove" data-id="${p.id}">🗑️</button>
        </div>
      </div>
      <div>${p.message}</div>
      <div style="color:var(--muted);font-size:12px">${new Date(p.createdAt).toLocaleString()}</div>
    `;
    list.appendChild(li);
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === 'like') {
      const post = state.posts.find(x => x.id === id);
      if (post) post.likes += 1;
      save(state);
      renderPosts();
    }
    if (action === 'remove') {
      state.posts = state.posts.filter(x => x.id !== id);
      save(state);
      renderPosts();
    }
  }, { once: true });
}

function setupPostForm() {
  const form = byId('postForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get('name') || 'Guest').toString().trim().slice(0, 40) || 'Guest';
    const message = (fd.get('message') || '').toString().trim().slice(0, 500);
    if (!message) return;
    const id = 'p' + Math.random().toString(36).slice(2, 9);
    state.posts.unshift({ id, name, message, likes: 0, createdAt: Date.now() });
    save(state);
    form.reset();
    renderPosts();
  });
}

// Marketplace
function renderMarket() {
  const list = byId('marketList');
  list.innerHTML = '';
  state.market.forEach(item => {
    const li = document.createElement('li');
    li.className = 'card';
    li.innerHTML = `
      <h3>🛒 ${item.title}</h3>
      <div class="price">$${item.price.toFixed(2)}</div>
      <div style="display:flex;gap:6px;align-items:center;margin-top:6px;">
        <span class="pill">${item.tag}</span>
        <button class="btn btn-outline" data-id="${item.id}">Compare DIY</button>
      </div>
      <div class="alt" id="alt-${item.id}" hidden>DIY Alternative: ${item.alt}</div>
    `;
    list.appendChild(li);
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const alt = byId('alt-' + id);
    if (alt) alt.hidden = !alt.hidden;
  }, { once: true });
}

// Contact
function setupContact() {
  const form = byId('contactForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const email = (fd.get('email') || '').toString();
    const msg = (fd.get('contactMessage') || '').toString();
    if (!email || !msg) return;
    alert('Thanks for reaching out! This demo stores no emails.');
    form.reset();
  });
}

function setYear() {
  byId('year').textContent = String(new Date().getFullYear());
}

function setupReset() {
  const btn = byId('resetProgress');
  btn.addEventListener('click', () => {
    if (!confirm('Reset your challenge progress and badges?')) return;
    state.challenges.forEach(c => c.done = false);
    state.streak = 0;
    state.badges = [];
    state.lastCompletionDate = null;
    save(state);
    renderChallenges();
    renderBadges();
  });
}

function init() {
  renderNav();
  renderChallenges();
  renderBadges();
  renderTips('all');
  setupTipFilters();
  setupCalculator();
  renderPosts();
  setupPostForm();
  renderMarket();
  setupContact();
  setupReset();
  setYear();
}

document.addEventListener('DOMContentLoaded', init);
