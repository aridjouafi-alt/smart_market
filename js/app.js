const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => Math.round(n).toLocaleString('en-US') + ' DA';
const P = () => Store.data.products;
const name = id => esc(Store.product(id)?.name || 'Deleted product');
let tab = 'products', horizon = 7, charts = [];

const T = $('#toast');
const toast = m => { const t = T, d = $('#modal'); (d.open ? d : document.body).appendChild(t); t.textContent = m; t.style.display = 'block'; clearTimeout(t.timer); t.timer = setTimeout(() => t.style.display = 'none', 3500); };
const card = (title, body) => `<section class="card"><h2>${title}</h2>${body}</section>`;
const kpis = list => `<div class="grid">${list.map(([l, v]) => `<div class="card kpi">${l}<b>${v}</b></div>`).join('')}</div>`;
const table = (heads, rows) => `<div class="scroll"><table><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${heads.length}">Nothing to show yet.</td></tr>`}</table></div>`;
const canvas = id => `<div class="chart"><canvas id="${id}"></canvas></div>`;
const badge = p => p.qty === 0 ? '<span class="badge out">Out of stock</span>' : p.qty <= p.min ? '<span class="badge low">Low stock</span>' : '<span class="badge">In stock</span>';
function chart(id, type, labels, sets) {
  if (!window.Chart) return $('#' + id).parentNode.textContent = 'Connect to the internet to load charts.';
  const colors = ['#0b5e63', '#e8962e', '#8bbfc2'];
  charts.push(new Chart($('#' + id), { type, data: { labels: labels.map(tr), datasets: sets.map(([label, data], i) => ({ label: tr(label), data, backgroundColor: colors[i], borderColor: colors[i], tension: .3, pointRadius: 0 })) }, options: { maintainAspectRatio: false } }));
}

// Sales helpers
const sales = () => Store.data.tx.filter(t => t.type === 'sale');
const since = (list, n) => list.filter(t => t.date > day(-n));
const sum = (list, key = 'qty') => list.reduce((a, t) => a + t[key], 0);
const best = n => P().map(p => [p, sum(since(sales(), n).filter(t => t.pid === p.id))]).sort((a, b) => b[1] - a[1]);
const daily = n => { const labels = [...Array(n)].map((_, i) => day(i - n + 1)); return [labels.map(d => d.slice(5)), labels.map(d => sum(sales().filter(t => t.date === d), 'total'))]; };
const history = list => table(['Date', 'Type', 'Product', 'Qty', 'Total / supplier'], [...list].sort((a, b) => a.date.localeCompare(b.date)).slice(-12).reverse().map(t => [t.date, t.type === 'sale' ? 'Sale' : 'Purchase', name(t.pid), t.qty, t.type === 'sale' ? money(t.total) : esc(t.supplier)]));

// Forecast: 40% last 7 days + 60% last 30 days; safety stock = minimum stock
function forecast(p, days) {
  const mine = sales().filter(t => t.pid === p.id);
  const rate = .4 * sum(since(mine, 7)) / 7 + .6 * sum(since(mine, 30)) / 30;
  const demand = Math.round(rate * days), order = Math.max(0, demand + p.min - p.qty - p.incoming);
  const left = rate ? Math.floor(p.qty / rate) : Infinity;
  const reorder = day(rate ? Math.max(0, Math.floor((p.qty + p.incoming - p.min) / rate) - 2) : days);
  return { rate, demand, order, left, reorder, excess: rate > 0 && p.qty > rate * 30 + p.min };
}

// One transaction form, shared by Management and the AI Assistant
function txForm(d, fromAI) {
  const field = (label, html) => `<label>${label}${html}</label>`;
  return `<form id="tx" novalidate><div class="grid">
  ${field('Operation', `<select name="type" ${fromAI ? '' : 'disabled'}><option value="sale">Sale</option><option value="purchase" ${d.type === 'purchase' ? 'selected' : ''}>Purchase (stock received)</option></select>`)}
  ${field('Product', `<select name="pid"><option value="">Choose a product</option>${P().map(p => `<option value="${p.id}" ${p.id === d.pid ? 'selected' : ''}>${esc(p.name)} (${p.qty} in stock)</option>`).join('')}</select>`)}
  ${field('Quantity', `<input name="qty" type="number" min="1" value="${esc(d.qty)}">`)}
  ${field('Supplier (purchases)', `<input name="supplier" value="${esc(d.supplier)}">`)}
  ${field('Date', `<input name="date" type="date" max="${day()}" value="${d.date || day()}">`)}
  </div><p><b id="total"></b></p><div class="row"><button>Confirm</button><button type="button" class="alt" id="cancel">Cancel</button></div></form>`;
}
function openTx(d, type, done = () => {}) {
  const m = $('#modal');
  m.innerHTML = `<h2>${type === 'sale' ? 'Record a sale' : type ? 'Record incoming stock' : 'Check the details, then confirm'}</h2>` + txForm(d, !type);
  m.oncancel = e => { e.preventDefault(); $('#cancel').click(); };
  m.showModal(); bindTx(type, done);
  addScanner($('#tx'), sku => {
    const p = P().find(x => x.sku === sku), f = $('#tx');
    if (!p) return toast('No product matches this QR code.');
    f.pid.value = p.id; f.qty.value ||= 1; f.oninput(); toast('Scanned ' + p.name);
  });
}
function bindTx(type, done) {
  const f = $('#tx'), m = $('#modal');
  const read = () => ({ type: type || f.elements.type.value, pid: f.pid.value, qty: f.qty.value, supplier: f.supplier.value, date: f.date.value });
  const update = () => { const v = read(), p = Store.product(v.pid); $('#total').textContent = v.type === 'sale' && p ? 'Total: ' + money(p.price * v.qty) : ''; f.supplier.disabled = v.type === 'sale'; };
  f.oninput = update; update();
  f.onsubmit = e => { e.preventDefault(); try { Store.record(read()); done(true); m.close(); render(); toast('Saved. Inventory updated.'); } catch (err) { toast(err.message); } };
  $('#cancel').onclick = () => { done(false); m.close(); render(); };
}

function productForm(p = {}) {
  const m = $('#modal'); m.oncancel = null;
  const input = (k, label, type = 'number', def = '') => `<label>${label}<input name="${k}" type="${type}" min="0" required value="${esc(p[k] ?? def)}"></label>`;
  m.innerHTML = `<h2>${p.id ? 'Edit product' : 'Add product'}</h2><form><div class="grid">${input('name', 'Product name', 'text')}${input('cat', 'Category', 'text')}${input('sku', 'SKU', 'text', 'SM-' + Date.now().toString().slice(-5))}${input('price', 'Price (DA)')}${input('qty', 'Quantity')}${input('min', 'Minimum stock')}${input('incoming', 'Incoming orders', 'number', 0)}</div><div class="row"><button>Save product</button><button type="button" class="alt">Cancel</button></div></form>`;
  if (!m.open) m.showModal();
  m.querySelector('.alt').onclick = () => m.close();
  if (!p.id) addScanner(m.querySelector('form'), (sku, label) => {
    const known = P().find(x => x.sku === sku);
    if (known) { stopScan(); productForm(known); return toast('Product already exists. Edit it here.'); }
    const f = m.querySelector('form');
    f.elements.sku.value = sku; if (label) f.elements.name.value = label;
    toast('QR details filled in.');
  });
  m.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target));
    ['name', 'cat', 'sku'].forEach(k => v[k] = v[k].trim());
    ['price', 'qty', 'min', 'incoming'].forEach(k => v[k] = Number(v[k]));
    if (!v.name || !v.cat || !v.sku) return toast('Name, category and SKU cannot be blank.');
    if (v.price <= 0 || !['qty', 'min', 'incoming'].every(k => Number.isInteger(v[k]))) return toast('Price must be above 0 and stock values whole numbers.');
    if (P().some(x => x.id !== p.id && x.sku === v.sku)) return toast('That SKU is already used.');
    p.id ? Object.assign(p, v) : P().push({ id: 'p' + Date.now(), ...v });
    Store.save(); m.close(); render(); toast('Product saved.');
  };
}
function showQR(p) {
  const m = $('#modal'); m.oncancel = null;
  m.innerHTML = `<h2>${esc(p.name)}</h2><div id="qr"></div><p>${esc(p.sku)}, ${money(p.price)}</p><p class="mute">Prototype: the scan is simulated, no scanner hardware is connected.</p><div class="row"><button id="scan" class="gold">Simulate scan</button><button id="close" class="alt">Close</button></div>`;
  m.showModal();
  window.QRCode ? new QRCode($('#qr'), { text: `${p.sku}|${p.name}`, width: 180, height: 180 }) : $('#qr').textContent = 'QR library needs an internet connection.';
  $('#close').onclick = () => m.close();
  $('#scan').onclick = () => { m.close(); openTx({ type: 'sale', pid: p.id, qty: 1 }, 'sale'); toast('Scanned ' + p.name); };
}

const views = {
  overview() {
    const low = P().filter(p => p.qty <= p.min);
    $('#view').innerHTML = `<h1>Overview</h1><p class="mute">Your supermarket today. Sample data, prices in DA.</p>
    <div class="row"><button data-go="add">Add product</button><button data-go="sales">Record sale</button><button class="gold" data-go="ai">Open AI assistant</button></div>
    ${kpis([['Total products', P().length], ['Inventory value', money(P().reduce((a, p) => a + p.price * p.qty, 0))], ["Today's sales", money(sum(since(sales(), 1), 'total'))], ['Low-stock products', low.length]])}
    ${low.length ? `<div class="note">Restock soon: ${low.map(p => `${esc(p.name)} (${p.qty})`).join(', ')}</div>` : ''}
    <div class="grid two">${card('Stock by product', canvas('stock'))}${card('Best sellers, last 30 days', table(['Product', 'Units'], best(30).slice(0, 5).map(([p, n]) => [esc(p.name), n])))}</div>
    ${card('Recent transactions', history(Store.data.tx))}`;
    chart('stock', 'bar', P().map(p => p.name), [['In stock', P().map(p => p.qty)], ['Minimum', P().map(p => p.min)]]);
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const g = b.dataset.go; if (g === 'add') return productForm(); if (g === 'ai') return location.hash = 'assistant'; openTx({ type: 'sale' }, 'sale'); });
  },
  management() {
    const tabs = [['products', 'Products and inventory'], ['sales', 'Sales'], ['purchases', 'Purchases'], ['qr', 'QR codes']];
    const type = tab === 'sales' ? 'sale' : 'purchase';
    let body;
    if (tab === 'products') body = card('Products', `<div class="row"><input id="q" placeholder="Search name or SKU"><select id="cat"><option value="">All categories</option>${[...new Set(P().map(p => p.cat))].map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select><button id="add">Add product</button></div><div id="list"></div>`);
    else if (tab === 'qr') body = card('Product QR codes (prototype)', table(['Product', 'SKU', ''], P().map(p => [esc(p.name), esc(p.sku), `<button class="sm" data-qr="${p.id}">View QR code</button>`])));
    else body = `<div class="row"><button id="new">${type === 'sale' ? 'Add sale' : 'Add purchase'}</button></div>` + card(type === 'sale' ? 'Sales history (latest 12)' : 'Purchase history (latest 12)', history(Store.data.tx.filter(t => t.type === type)));
    $('#view').innerHTML = `<h1>Management</h1><p class="mute">Manual operations. No assistant needed.</p><div class="row">${tabs.map(([k, l]) => `<button class="${k === tab ? '' : 'alt'}" data-tab="${k}">${l}</button>`).join('')}</div>${body}`;
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    document.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => showQR(Store.product(b.dataset.qr)));
    if ($('#new')) $('#new').onclick = () => openTx({ type }, type);
    if (tab !== 'products') return;
    const list = () => {
      const q = $('#q').value.toLowerCase(), c = $('#cat').value;
      $('#list').innerHTML = table(['Product', 'Category', 'SKU', 'Price', 'Qty', 'Min', 'Status', 'Actions'], P().filter(p => (p.name + p.sku).toLowerCase().includes(q) && (!c || p.cat === c)).map(p => [esc(p.name), esc(p.cat), esc(p.sku), money(p.price), p.qty, p.min, badge(p), `<button class="sm" data-edit="${p.id}">Edit</button><button class="sm alt" data-stock="${p.id}">Update stock</button><button class="sm alt" data-del="${p.id}">Delete</button>`]));
      document.querySelectorAll('[data-edit],[data-stock]').forEach(b => b.onclick = () => { productForm(Store.product(b.dataset.edit || b.dataset.stock)); if (b.dataset.stock) $('#modal [name=qty]').select(); });
      document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; return b.textContent = 'Confirm delete'; }
        Store.data.products = P().filter(p => p.id !== b.dataset.del); Store.save(); render(); toast('Product deleted.');
      });
    };
    $('#q').oninput = $('#cat').onchange = list; $('#add').onclick = () => productForm(); list();
  },
  assistant() {
    const d = Store.data, examples = ['We received 50 bottles of milk today from supplier Al Amal.', 'We sold 20 bottles of milk.', 'We received 30 boxes of eggs from supplier X.', 'Add 15 bottles of orange juice to inventory.', 'We sold 10 loaves of bread.'];
    $('#view').innerHTML = `<h1>AI Assistant</h1><p class="mute">Simulated assistant (English). Nothing is saved until you press Confirm.</p>
    <div class="row">${examples.map(e => `<button class="alt sm ex">${e}</button>`).join('')}</div>
    <section class="card"><div class="chat" id="chat">${[{ t: 'Tell me what you sold or received.' }, ...d.chat].map(m => `<div class="msg ${m.u ? 'user' : ''}">${esc(m.t)}</div>`).join('')}</div>
    <div class="row"><button id="mic" class="alt" aria-label="Voice input"><i class="fa-solid fa-microphone"></i></button><input id="say" placeholder="Type a sale or delivery"><button id="send">Send</button><button id="clear" class="alt">Clear</button></div></section>
    ${d.draft ? '<button id="review" class="gold">Review pending operation</button>' : ''}`;
    $('#chat').scrollTop = 1e6;
    const review = () => openTx(d.draft, null, ok => { d.chat.push({ t: ok ? 'Operation confirmed and saved.' : 'Cancelled. Inventory was not changed.' }); d.draft = null; Store.save(); });
    if (d.draft) $('#review').onclick = review;
    const send = () => {
      const text = $('#say').value.trim(); if (!text) return toast('Type a message first.');
      const r = parseMessage(text, P()); d.chat.push({ u: 1, t: text });
      if (r.type) d.draft = r; else d.chat.push({ t: 'I could not tell if this is a sale or a delivery. Try “We sold 5 bread”.' });
      Store.save(); render(); if (r.type) review();
    };
    $('#send').onclick = send; $('#say').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
    document.querySelectorAll('.ex').forEach(b => b.onclick = () => { $('#say').value = b.textContent; $('#say').focus(); });
    $('#clear').onclick = () => { d.chat = []; d.draft = null; Store.save(); render(); };
    $('#mic').onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return toast('Voice input is not supported here. Please type instead.');
      const rec = new SR(); rec.lang = { en: 'en-US', ar: 'ar-SA', dz: 'ar-DZ' }[LANG];
      rec.onresult = e => $('#say').value = e.results[0][0].transcript;
      rec.onerror = e => toast(`Voice input failed (${e.error}). You can type instead.`);
      rec.onend = () => $('#mic')?.classList.remove('listen');
      try { rec.start(); $('#mic').classList.add('listen'); toast('Listening. Speak, then press Send.'); } catch { toast('Voice input could not start.'); }
    };
  },
  forecast() {
    const f = P().map(p => [p, forecast(p, horizon)]);
    const risk = f.filter(([, x]) => x.left <= horizon), over = f.filter(([, x]) => x.excess);
    const months = [...Array(6)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); return d.toLocaleDateString('en-CA').slice(0, 7); });
    const weeks = [3, 2, 1, 0], inWeek = (type, w) => sum(Store.data.tx.filter(t => t.type === type && t.date > day(-7 * (w + 1)) && t.date <= day(-7 * w)));
    const weekday = [0, 1, 2, 3, 4, 5, 6].map(i => { const l = sales().filter(t => new Date(t.date + 'T12:00').getDay() === i); return Math.round(sum(l) / (new Set(l.map(t => t.date)).size || 1)); });
    $('#view').innerHTML = `<h1>AI Forecast & Analytics</h1><h2><i class="fa-solid fa-crown"></i> Premium subscription</h2>
    <div class="note">Prototype simulation on illustrative data, not a trained AI model.</div>
    <div class="row">${[7, 30].map(n => `<button data-h="${n}" class="${n === horizon ? '' : 'alt'}">Next ${n} days</button>`).join('')}</div>
    ${kpis([['Predicted demand (units)', sum(f.map(x => x[1]), 'demand')], ['May run out', risk.length], ['Excess inventory', over.length], ['Units to order', sum(f.map(x => x[1]), 'order')]])}
    ${card('Recommendations', f.filter(([, x]) => x.order).map(([p, x]) => `<div class="note">Order <b>${x.order}</b> units of ${esc(p.name)} by ${x.reorder}. Current stock lasts about ${x.left} days.</div>`).join('') + (over.length ? `<p>Pause reordering: ${over.map(([p]) => esc(p.name)).join(', ')}.</p>` : '') || 'No orders needed for this period.')}
    ${card('Forecast table', table(['Product', 'Demand', 'Safety', 'Stock', 'Incoming', 'Order', 'Reorder date', 'Risk'], f.map(([p, x]) => [esc(p.name), x.demand, p.min, p.qty, p.incoming, `<b>${x.order}</b>`, x.order ? x.reorder : 'Not needed', x.left <= horizon ? '<span class="badge low">May run out</span>' : x.excess ? '<span class="badge out">Excess</span>' : '<span class="badge">OK</span>'])) + '<p class="mute">Order = demand + safety stock − current stock − incoming (never below 0).</p>')}
    <div class="grid two">${[['Sales, last 7 days (DA)', 'd7'], ['Sales, last 30 days (DA)', 'd30'], ['Monthly trend and season (units, current month partial)', 'mon'], ['Inventory movements by week', 'mov'], ['Weekly pattern (average units)', 'wk'], ['Product demand forecast', 'cmp']].map(([t, id]) => card(t, canvas(id))).join('')}</div>
    ${card('Product performance, last 30 days', table(['Product', 'Units', 'Revenue'], best(30).map(([p, n]) => [esc(p.name), n, money(sum(since(sales(), 30).filter(t => t.pid === p.id), 'total'))])))}`;
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { horizon = +b.dataset.h; render(); });
    [7, 30].forEach(n => { const [l, v] = daily(n); chart('d' + n, 'line', l, [['Sales', v]]); });
    chart('mon', 'line', months, [['All products', months.map(m => sum(sales().filter(t => t.date.startsWith(m))))], ['Drinks', months.map(m => sum(sales().filter(t => t.date.startsWith(m) && Store.product(t.pid)?.cat === 'Drinks')))]]);
    chart('mov', 'bar', ['3 weeks ago', '2 weeks ago', 'Last week', 'This week'], [['Received', weeks.map(w => inWeek('purchase', w))], ['Sold', weeks.map(w => inWeek('sale', w))]]);
    chart('wk', 'bar', ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], [['Units', weekday]]);
    chart('cmp', 'bar', P().map(p => p.name), [['7 days', P().map(p => forecast(p, 7).demand)], ['30 days', P().map(p => forecast(p, 30).demand)]]);
  }
};

function render() {
  const page = views[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';
  charts.forEach(c => c.destroy()); charts = [];
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + page));
  views[page]();
}
Store.load(); onhashchange = () => { $('#modal').close(); render(); scrollTo(0, 0); }; render();
