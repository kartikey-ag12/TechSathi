// ── STATE ──────────────────────────────────────────────
const ALL = [...MOBILES, ...LAPTOPS];
let lang = localStorage.getItem('ts_lang') || 'en';
let compareList = JSON.parse(localStorage.getItem('ts_compare') || '[]');
let currentPage = 'home';
let sugSort = 'az';
let searchQuery = '';
let filterCat = 'all';
let currentDeviceId = null;
let budgetTab = 'mobile';
let reqCat = 'mobile';

// ── LANG ───────────────────────────────────────────────
const T = {
  en: {
    heroSub: "Search any phone or laptop — get full specs, AI advice, and side-by-side comparisons. No more confusion!",
    topPicksSub: "Best value devices across all budgets",
    budgetSub: "Enter your budget and find the best devices",
    reqSub: "Tell us what you need — we'll find your perfect device",
    compareSub: "Select devices to compare side by side",
    compareAISub: "Which one should you buy?",
    budgetAISub: "Best buy recommendation",
    addCompare: "+ Compare", removeCompare: "✓ Added",
    viewDetail: "View Details", viewAll: "View All",
    usecases: ["🎮 Gaming","📸 Photography","🔋 Long Battery","📚 Student","🎬 Content Creation","💼 Business"]
  },
  hi: {
    heroSub: "Koi bhi phone ya laptop search karo — full specs, AI advice aur comparison sab ek jagah!",
    topPicksSub: "Sabse acche value-for-money devices",
    budgetSub: "Apna budget daalo aur best devices dhundho",
    reqSub: "Batao tumhe kya chahiye — hum best device dhundhenge",
    compareSub: "Devices ko side-by-side compare karo",
    compareAISub: "Konsa kharidna chahiye?",
    budgetAISub: "Best kharidne ki salah",
    addCompare: "+ Compare", removeCompare: "✓ Jod Diya",
    viewDetail: "Details Dekho", viewAll: "Sab Dekho",
    usecases: ["🎮 Gaming","📸 Photography","🔋 Long Battery","📚 Student","🎬 Content Creation","💼 Business"]
  }
};
function t(k){ return T[lang][k] || T.en[k]; }

function toggleLang(){
  lang = lang === 'en' ? 'hi' : 'en';
  localStorage.setItem('ts_lang', lang);
  document.getElementById('langBtn').textContent = lang === 'en' ? '🇮🇳 HI' : '🇺🇸 EN';
  AI.setLang(lang);
  applyLangText();
  if(currentPage === 'home') renderHome();
  if(currentPage === 'search') applyFilters();
}
function applyLangText(){
  ['heroSub','topPicksSub','budgetSub','reqSub','compareSub','compareAISub','budgetAISub'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.textContent = t(id);
  });
}

// ── NAVIGATION ─────────────────────────────────────────
function navigate(page, query='', cat=''){
  document.querySelectorAll('.page').forEach(p=>{ p.classList.remove('active'); p.classList.add('hidden'); });
  document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('active'));
  const el = document.getElementById('page-'+page);
  if(el){ el.classList.remove('hidden'); el.classList.add('active'); }
  const nl = document.querySelector(`.nav-link[data-page="${page}"]`);
  if(nl) nl.classList.add('active');
  currentPage = page;
  window.scrollTo(0,0);

  if(page === 'home') renderHome();
  if(page === 'search'){
    if(cat){ document.querySelector(`input[name="catFilter"][value="${cat}"]`).checked = true; filterCat = cat; }
    if(query){ document.getElementById('searchInput').value = query; }
    applyFilters();
  }
  if(page === 'compare') renderCompare();
  if(page === 'budget') renderBudgetPage();
  if(page === 'req') renderReqPage();
}

// ── FILTER DRAWER (mobile) ────────────────────────────
function openFilter(){
  document.getElementById('filterPanel').classList.add('open');
  document.getElementById('filterOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeFilter(){
  document.getElementById('filterPanel').classList.remove('open');
  document.getElementById('filterOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ── TOAST ──────────────────────────────────────────────
function showToast(msg, type='success'){
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = `toast ${type} show`;
  setTimeout(()=>t.classList.remove('show'), 2500);
}

// ── COMPARE ────────────────────────────────────────────
function updateCompareBtn(){
  const btn = document.getElementById('compareBtn');
  const cnt = document.getElementById('compareCnt');
  cnt.textContent = compareList.length;
  if(compareList.length >= 2){ btn.classList.remove('hidden'); } else { btn.classList.add('hidden'); }
  localStorage.setItem('ts_compare', JSON.stringify(compareList));
}
function toggleCompare(id){
  const idx = compareList.indexOf(id);
  if(idx > -1){ compareList.splice(idx,1); showToast('Removed from compare','error'); }
  else if(compareList.length >= 3){ showToast('Max 3 devices allowed','error'); return; }
  else { compareList.push(id); showToast('Added to compare ✓'); }
  updateCompareBtn();
  document.querySelectorAll(`.btn-compare[data-id="${id}"]`).forEach(b=>{
    const active = compareList.includes(id);
    b.classList.toggle('active', active);
    b.textContent = active ? t('removeCompare') : t('addCompare');
  });
}

// ── IMAGE HELPERS ─────────────────────────────────────
function imgFallback(el, name, cat){
  const label = encodeURIComponent(name.length > 18 ? name.slice(0,18)+'...' : name);
  const icon = cat === 'laptop' ? '💻' : '📱';
  el.src = `https://placehold.co/200x200/1e1e2e/6366f1?text=${icon}+${label}`;
  el.onerror = null;
}

// ── DEVICE CARD ────────────────────────────────────────
function deviceCard(d){
  const inCmp = compareList.includes(d.id);
  const specs = d.category === 'mobile'
    ? [d.specs.ram, d.specs.battery?.split(',')[0], d.specs.display?.split('"')[0]+'"']
    : [d.specs.ram, d.specs.processor?.split(' ').slice(0,3).join(' '), d.specs.battery_life];
  const shortName = d.name.length > 22 ? d.name.slice(0,22)+'...' : d.name;
  return `<div class="device-card" onclick="openDevice('${d.id}')">
    <div class="value-badge">${d.valueScore}/100</div>
    <div class="card-img-wrap"><img src="${d.image}" alt="${d.name}" loading="lazy" onerror="imgFallback(this,'${shortName.replace(/'/g,'').replace(/"/g,'')}','${d.category}')"/></div>
    <div class="card-body">
      <div class="card-brand">${d.brand}</div>
      <div class="card-name">${d.name}</div>
      <div class="card-variant">${d.variant}</div>
      <div class="card-price">₹${d.price.toLocaleString('en-IN')}</div>
      <div class="card-specs">${specs.filter(Boolean).map(s=>`<span class="spec-chip">${s}</span>`).join('')}</div>
      <div class="card-actions" onclick="event.stopPropagation()">
        <button class="btn-compare ${inCmp?'active':''}" data-id="${d.id}" onclick="toggleCompare('${d.id}')">${inCmp?t('removeCompare'):t('addCompare')}</button>
        <button class="btn-detail" onclick="openDevice('${d.id}')">${t('viewDetail')}</button>
      </div>
    </div>
  </div>`;
}

// ── HOME ───────────────────────────────────────────────
function renderHome(){
  applyLangText();
  const topPicks = [...ALL].sort((a,b)=>b.valueScore-a.valueScore).slice(0,8);
  document.getElementById('topPicksGrid').innerHTML = topPicks.map(deviceCard).join('');
  const trending = [...ALL].sort((a,b)=>b.launchDate.localeCompare(a.launchDate)).slice(0,16);
  const track = document.getElementById('trendingTrack');
  const items = trending.map(d=>`<div class="trending-item" onclick="openDevice('${d.id}')">🔥<span>${d.name} — ₹${d.price.toLocaleString('en-IN')}</span></div>`).join('');
  track.innerHTML = items + items; // duplicate for infinite scroll
}

// ── HERO SEARCH ────────────────────────────────────────
let sugSortMode = 'az';
function setSugSort(mode){
  sugSortMode = mode;
  document.querySelectorAll('.sug-sort-btn').forEach(b=>b.classList.remove('active'));
  const map = {az:'sortAZ',new:'sortNew',old:'sortOld'};
  document.getElementById(map[mode]).classList.add('active');
  renderSuggestions(document.getElementById('heroSearch').value);
}

function renderSuggestions(q){
  const drop = document.getElementById('heroSugDrop');
  const list = document.getElementById('sugList');
  if(!q || q.length < 1){ drop.classList.add('hidden'); return; }
  let results = ALL.filter(d=>
    d.name.toLowerCase().includes(q.toLowerCase()) ||
    d.brand.toLowerCase().includes(q.toLowerCase())
  );
  if(sugSortMode === 'az') results.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sugSortMode === 'new') results.sort((a,b)=>b.launchDate.localeCompare(a.launchDate));
  else results.sort((a,b)=>a.launchDate.localeCompare(b.launchDate));
  results = results.slice(0,8);
  if(!results.length){ drop.classList.add('hidden'); return; }
  list.innerHTML = results.map(d=>`
    <div class="sug-item" onclick="openDevice('${d.id}')">
      <img class="sug-img" src="${d.image}" alt="${d.name}" onerror="this.src='https://placehold.co/40x40/1e1e2e/6366f1?text=📱'"/>
      <div class="sug-info">
        <div class="sug-name">${d.name}</div>
        <div class="sug-variant">${d.variant} · ${d.category === 'mobile' ? '📱' : '💻'}</div>
      </div>
      <div class="sug-meta">
        <span class="sug-price">₹${d.price.toLocaleString('en-IN')}</span>
        <span class="sug-year">${d.launchDate.slice(0,4)}</span>
      </div>
    </div>`).join('');
  drop.classList.remove('hidden');
}

document.addEventListener('click', e=>{
  if(!e.target.closest('.search-wrap')) document.getElementById('heroSugDrop').classList.add('hidden');
});

function doHeroSearch(){
  const q = document.getElementById('heroSearch').value.trim();
  if(!q) return;
  document.getElementById('heroSugDrop').classList.add('hidden');
  navigate('search', q, '');
}

// ── SEARCH / FILTERS ───────────────────────────────────
function buildBrandList(){
  const brands = [...new Set(ALL.map(d=>d.brand))].sort();
  document.getElementById('brandList').innerHTML = brands.map(b=>
    `<label class="check-item"><input type="checkbox" class="brandCheck" value="${b}" onchange="applyFilters()"> ${b}</label>`
  ).join('');
}

function applyFilters(){
  const q = document.getElementById('searchInput').value.toLowerCase();
  const catEl = document.querySelector('input[name="catFilter"]:checked');
  const cat = catEl ? catEl.value : 'all';
  const maxP = parseInt(document.getElementById('priceRange').value);
  const checkedBrands = [...document.querySelectorAll('.brandCheck:checked')].map(c=>c.value);
  const sort = document.getElementById('sortBy').value;
  let res = ALL.filter(d=>{
    if(cat !== 'all' && d.category !== cat) return false;
    if(d.price > maxP) return false;
    if(checkedBrands.length && !checkedBrands.includes(d.brand)) return false;
    if(q && !d.name.toLowerCase().includes(q) && !d.brand.toLowerCase().includes(q)) return false;
    return true;
  });
  if(sort === 'price-asc') res.sort((a,b)=>a.price-b.price);
  else if(sort === 'price-desc') res.sort((a,b)=>b.price-a.price);
  else if(sort === 'newest') res.sort((a,b)=>b.launchDate.localeCompare(a.launchDate));
  else if(sort === 'value') res.sort((a,b)=>b.valueScore-a.valueScore);
  const grid = document.getElementById('resultsGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultsCount');
  count.textContent = `${res.length} device${res.length !== 1?'s':''} found`;
  if(!res.length){ grid.innerHTML=''; empty.classList.remove('hidden'); }
  else { empty.classList.add('hidden'); grid.innerHTML = res.map(deviceCard).join(''); }
}

function updatePriceDisplay(){
  const v = document.getElementById('priceRange').value;
  document.getElementById('priceDisplay').textContent = '₹' + parseInt(v).toLocaleString('en-IN');
}

function clearFilters(){
  document.getElementById('priceRange').value = 200000;
  updatePriceDisplay();
  document.querySelectorAll('.brandCheck').forEach(c=>c.checked=false);
  document.querySelector('input[name="catFilter"][value="all"]').checked=true;
  document.getElementById('sortBy').value='relevance';
  document.getElementById('searchInput').value='';
  applyFilters();
}

// ── DEVICE DETAIL ──────────────────────────────────────
function openDevice(id){
  currentDeviceId = id;
  const d = ALL.find(x=>x.id===id);
  if(!d) return;
  navigate('detail');
  const inCmp = compareList.includes(id);
  const specRows = Object.entries(d.specs).filter(([k,v])=>v).map(([k,v])=>{
    const labels = {display:'Display',processor:'Processor',ram:'RAM',storage:'Storage',camera:'Camera',battery:'Battery',os:'Operating System',weight:'Weight',gpu:'GPU',battery_life:'Battery Life',features:'Key Features',cpu:'CPU',display_size:'Display Size'};
    return `<tr><td>${labels[k]||k}</td><td>${v}</td></tr>`;
  }).join('');
  document.getElementById('specsTable').innerHTML = specRows;
  document.getElementById('detailTop').innerHTML = `
    <div class="detail-img-box"><img src="${d.image}" alt="${d.name}" onerror="this.src='https://placehold.co/300x300/1e1e2e/6366f1?text=📱'"/></div>
    <div class="detail-info">
      <div class="detail-brand">${d.brand} · ${d.category === 'mobile' ? '📱 Mobile' : '💻 Laptop'} · ${d.launchDate.slice(0,4)}</div>
      <div class="detail-name">${d.name}</div>
      <div class="detail-variant">${d.variant}</div>
      <div class="detail-price">₹${d.price.toLocaleString('en-IN')}</div>
      <div class="detail-actions">
        <a href="${d.buyLinks.amazon}" target="_blank" class="btn-amazon">🛒 Amazon</a>
        <a href="${d.buyLinks.flipkart}" target="_blank" class="btn-flipkart">🛍 Flipkart</a>
        <button class="btn-add-compare ${inCmp?'active':''}" id="detailCmpBtn" onclick="toggleCompare('${id}');document.getElementById('detailCmpBtn').classList.toggle('active',compareList.includes('${id}'))">${inCmp?'✓ Added to Compare':'⚖️ Add to Compare'}</button>
      </div>
      <div class="pros-cons">
        <div class="pros-box"><h4>✅ Pros</h4><ul>${d.pros.map(p=>`<li>${p}</li>`).join('')}</ul></div>
        <div class="cons-box"><h4>❌ Cons</h4><ul>${d.cons.map(c=>`<li>${c}</li>`).join('')}</ul></div>
      </div>
    </div>`;
  document.getElementById('aiSection').innerHTML = `
    <div class="ai-header">
      <div class="ai-icon">🤖</div>
      <div><div class="ai-title">Ask TechSathi AI</div><div class="ai-subtitle">Ask anything about ${d.name}</div></div>
    </div>
    <div class="ai-chips">
      ${['Good for gaming?','Best for students?','Worth the price?','Any better alternatives?','Camera quality?'].map(q=>`<button class="ai-chip" onclick="askAI('${q}')">${q}</button>`).join('')}
    </div>
    <div class="ai-input-row">
      <input class="ai-input" id="aiInput" type="text" placeholder="${lang==='hi'?'Kuch bhi puchho...':'Ask anything about this device...'}"/>
      <button class="ai-ask-btn" onclick="askAI()">Ask AI →</button>
    </div>
    <div class="ai-response" id="aiResponse">AI se kuch bhi puchho — gaming, camera, battery, alternatives...</div>`;
}

async function askAI(preset){
  const d = ALL.find(x=>x.id===currentDeviceId);
  if(!d) return;
  const input = document.getElementById('aiInput');
  const q = preset || input.value.trim();
  if(!q) return;
  input.value = q;
  const resp = document.getElementById('aiResponse');
  resp.innerHTML = '<div class="ai-loading"><div class="ai-dot"></div><div class="ai-dot"></div><div class="ai-dot"></div><span>Thinking...</span></div>';
  const answer = await AI.askAboutDevice(d.name + ' (₹' + d.price.toLocaleString('en-IN') + ', ' + d.specs.processor + ', ' + (d.specs.ram||'') + ')', q);
  resp.textContent = answer;
}

// ── COMPARE ────────────────────────────────────────────
function renderCompare(){
  const devices = compareList.map(id=>ALL.find(d=>d.id===id)).filter(Boolean);
  const slots = document.getElementById('compareSlots');
  const tableWrap = document.getElementById('compareTableWrap');
  const empty = document.getElementById('compareEmpty');
  if(!devices.length){ tableWrap.classList.add('hidden'); empty.classList.remove('hidden'); slots.innerHTML=''; return; }
  empty.classList.add('hidden');
  const slotsHTML = devices.map(d=>`
    <div class="compare-slot filled">
      <img src="${d.image}" alt="${d.name}" onerror="this.src='https://placehold.co/100x100/1e1e2e/6366f1?text=📱'"/>
      <div class="compare-slot-name">${d.name}</div>
      <div class="compare-slot-price">₹${d.price.toLocaleString('en-IN')}</div>
      <div class="remove-compare" onclick="toggleCompare('${d.id}');renderCompare()">✕ Remove</div>
    </div>`).join('');
  const addSlot = devices.length < 3 ? `<div class="compare-slot" onclick="navigate('search')"><div style="font-size:32px">+</div><div style="color:var(--text2);font-size:14px">Add Device</div></div>` : '';
  slots.innerHTML = slotsHTML + addSlot;
  if(devices.length >= 2){
    tableWrap.classList.remove('hidden');
    const allKeys = ['price','display','processor','ram','storage','camera','battery','os','weight','gpu','battery_life'];
    const keyLabels = {price:'Price',display:'Display',processor:'Processor',ram:'RAM',storage:'Storage',camera:'Camera',battery:'Battery',os:'OS',weight:'Weight',gpu:'GPU',battery_life:'Battery Life'};
    const headerRow = `<tr><th>Feature</th>${devices.map(d=>`<th>${d.name}</th>`).join('')}</tr>`;
    const rows = allKeys.map(k=>{
      const vals = devices.map(d=>k==='price'?d.price:(d.specs[k]||null));
      if(vals.every(v=>!v)) return '';
      let bestIdx = -1;
      if(k==='price'){
        const min = Math.min(...vals.filter(Boolean));
        bestIdx = vals.indexOf(min);
      }
      const cells = vals.map((v,i)=>{
        const isBest = i===bestIdx;
        const display = k==='price' ? '₹'+v.toLocaleString('en-IN') : (v||'—');
        return `<td class="${isBest?'cell-best':''}">${display}</td>`;
      }).join('');
      return `<tr><td>${keyLabels[k]||k}</td>${cells}</tr>`;
    }).filter(Boolean).join('');
    document.getElementById('compareTable').innerHTML = headerRow + rows;
    document.getElementById('compareAIResponse').style.display='none';
  } else { tableWrap.classList.add('hidden'); }
}

async function getCompareVerdict(){
  const devices = compareList.map(id=>ALL.find(d=>d.id===id)).filter(Boolean);
  if(devices.length < 2) return;
  const resp = document.getElementById('compareAIResponse');
  resp.style.display='block';
  resp.innerHTML = '<div class="ai-loading"><div class="ai-dot"></div><div class="ai-dot"></div><div class="ai-dot"></div><span>Analyzing...</span></div>';
  const answer = await AI.compareDevices(devices);
  resp.textContent = answer;
}

// ── BUDGET ─────────────────────────────────────────────
function renderBudgetPage(){ applyLangText(); }
function setBudget(v){ document.getElementById('budgetInput').value = v; findBudget(); }
function switchBudgetTab(tab){
  budgetTab = tab;
  document.getElementById('btMobile').classList.toggle('active', tab==='mobile');
  document.getElementById('btLaptop').classList.toggle('active', tab==='laptop');
  const budget = parseInt(document.getElementById('budgetInput').value) || 0;
  if(budget) showBudgetResults(budget, tab);
}
function findBudget(){
  const budget = parseInt(document.getElementById('budgetInput').value);
  if(!budget || budget < 1000){ showToast('Valid budget daalo','error'); return; }
  document.getElementById('budgetResults').classList.remove('hidden');
  showBudgetResults(budget, budgetTab);
}
function showBudgetResults(budget, cat){
  // Filter: valid category, valid positive price, within budget
  // Skip suspiciously cheap devices (< 10% of budget) when budget >= 5000
  const res = ALL.filter(d=>{
    if(d.category !== cat) return false;
    if(!d.price || d.price <= 0 || isNaN(d.price)) return false;
    if(budget >= 5000 && d.price < budget * 0.1) return false;
    return d.price <= budget;
  }).sort((a,b)=>{
    const diff = b.valueScore - a.valueScore;
    if(Math.abs(diff) > 5) return diff;
    return b.price - a.price; // tiebreak: prefer higher priced (more features used)
  }).slice(0, 12);

  // Stretch picks: up to 15% above budget
  const stretch = ALL.filter(d=>{
    if(d.category !== cat || !d.price || d.price <= 0) return false;
    return d.price > budget && d.price <= Math.round(budget * 1.15);
  }).sort((a,b)=>b.valueScore - a.valueScore).slice(0, 3);

  const grid = document.getElementById('budgetGrid');
  if(!res.length){
    grid.innerHTML = `<div class="empty-state"><h3>No devices found under ₹${budget.toLocaleString("en-IN")}</h3><p>Try a higher budget</p></div>`;
  } else {
    let html = `<div style="grid-column:1/-1;margin-bottom:4px"><p style="color:var(--text2);font-size:13px;font-weight:600">${res.length} best devices under ₹${budget.toLocaleString("en-IN")} — sorted by best value</p></div>`;
    html += res.map(deviceCard).join("");
    if(stretch.length){
      html += `<div style="grid-column:1/-1;margin:24px 0 8px;padding:12px 16px;background:rgba(99,102,241,.08);border-radius:10px;border:1px dashed rgba(99,102,241,.35)"><p style="color:var(--accent);font-size:13px;font-weight:700;margin:0">⬆️ Worth stretching slightly? Top picks just above ₹${budget.toLocaleString("en-IN")}</p></div>`;
      html += stretch.map(deviceCard).join("");
    }
    grid.innerHTML = html;
  }
  document.getElementById('budgetAIResponse').textContent = 'Click "Get AI Recommendation" to see AI\'s pick';
}
async function getBudgetAI(){
  const budget = parseInt(document.getElementById('budgetInput').value);
  if(!budget) return;
  const res = ALL.filter(d=>
    d.category === budgetTab &&
    d.price > 0 && d.price <= budget &&
    (budget < 5000 || d.price >= budget * 0.1)
  ).sort((a,b)=>b.valueScore - a.valueScore).slice(0, 5);
  const resp = document.getElementById('budgetAIResponse');
  resp.innerHTML = '<div class="ai-loading"><div class="ai-dot"></div><div class="ai-dot"></div><div class="ai-dot"></div><span>Thinking...</span></div>';
  const answer = await AI.budgetRecommend(res, budget, budgetTab==='mobile'?'Mobile':'Laptop');
  resp.textContent = answer;
}

// ── REQUIREMENTS ───────────────────────────────────────
const USECASES = [
  {id:'gaming',icon:'🎮',label:'Gaming',tags:['gaming','performance'],perf:9,cam:3,bat:6,disp:8},
  {id:'photo',icon:'📸',label:'Photography',tags:['photography','camera'],perf:6,cam:10,bat:5,disp:7},
  {id:'battery',icon:'🔋',label:'Long Battery',tags:['battery'],perf:5,cam:4,bat:10,disp:5},
  {id:'student',icon:'📚',label:'Student',tags:['student','value','everyday'],perf:6,cam:5,bat:7,disp:6},
  {id:'content',icon:'🎬',label:'Content Creation',tags:['content-creation','photography'],perf:8,cam:8,bat:6,disp:9},
  {id:'business',icon:'💼',label:'Business',tags:['business','professional'],perf:7,cam:5,bat:8,disp:7}
];
let selectedUsecase = null;

function renderReqPage(){
  applyLangText();
  document.getElementById('usecaseGrid').innerHTML = USECASES.map(u=>`
    <div class="usecase-card ${selectedUsecase===u.id?'active':''}" id="uc_${u.id}" onclick="selectUsecase('${u.id}')">
      <div class="usecase-icon">${u.icon}</div>
      <div class="usecase-label">${u.label}</div>
    </div>`).join('');
  ['perf','cam','bat','disp'].forEach(k=>{
    const sl = document.getElementById(k+'Slider');
    sl.oninput = ()=>{ document.getElementById(k+'Val').textContent = sl.value; };
  });
}

function selectUsecase(id){
  selectedUsecase = id;
  document.querySelectorAll('.usecase-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('uc_'+id).classList.add('active');
  const uc = USECASES.find(u=>u.id===id);
  document.getElementById('perfSlider').value = uc.perf; document.getElementById('perfVal').textContent = uc.perf;
  document.getElementById('camSlider').value = uc.cam; document.getElementById('camVal').textContent = uc.cam;
  document.getElementById('batSlider').value = uc.bat; document.getElementById('batVal').textContent = uc.bat;
  document.getElementById('dispSlider').value = uc.disp; document.getElementById('dispVal').textContent = uc.disp;
}

function setReqCat(cat){
  reqCat = cat;
  document.getElementById('rcMobile').classList.toggle('active', cat==='mobile');
  document.getElementById('rcLaptop').classList.toggle('active', cat==='laptop');
}

function findMatch(){
  const perf = parseInt(document.getElementById('perfSlider').value);
  const cam = parseInt(document.getElementById('camSlider').value);
  const bat = parseInt(document.getElementById('batSlider').value);
  const disp = parseInt(document.getElementById('dispSlider').value);
  const maxBudget = parseInt(document.getElementById('reqBudget').value) || Infinity;
  const ucTags = selectedUsecase ? USECASES.find(u=>u.id===selectedUsecase)?.tags || [] : [];

  let pool = ALL.filter(d=>d.category===reqCat && d.price<=maxBudget);
  pool = pool.map(d=>{
    let score = d.valueScore;
    if(ucTags.some(tag=>d.tags.includes(tag))) score += 15;
    const specs = d.specs;
    const ramGB = parseInt(specs.ram) || 0;
    if(perf >= 7){ if(specs.processor?.match(/snapdragon 8|dimensity 9|m[123] pro|core i7|core i9|ryzen 7|ryzen 9/i)) score += perf*2; }
    if(cam >= 7){ if(specs.camera?.match(/\d{3}MP|50MP/i)) score += cam; }
    if(bat >= 7){ const batNum = parseInt(specs.battery||specs.battery_life) || 0; if(batNum>=5000||batNum>=10) score += bat; }
    if(ramGB >= 12) score += perf;
    return {...d, matchScore: score};
  }).sort((a,b)=>b.matchScore-a.matchScore).slice(0,6);

  document.getElementById('reqResults').classList.remove('hidden');
  document.getElementById('reqGrid').innerHTML = pool.length ? pool.map(deviceCard).join('') : `<div class="empty-state"><h3>No matches found</h3><p>Try changing your requirements or budget</p></div>`;
}

// ── INIT ───────────────────────────────────────────────
document.getElementById('heroSearch').addEventListener('input', e=>renderSuggestions(e.target.value));
document.getElementById('heroSearch').addEventListener('keydown', e=>{ if(e.key==='Enter') doHeroSearch(); });
AI.setLang(lang);
buildBrandList();
updateCompareBtn();
renderHome();
renderReqPage();
