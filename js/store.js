// Shared data layer: every screen reads and writes through Store.
const day = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA'); };
const Store = {
  KEY: 'smartmarket-v1',
  seed() {
    const rows = [['Milk (1L)','Dairy',120,80,20,14],['Yogurt','Dairy',50,45,15,9],['Bread','Bakery',30,100,25,30],['Eggs (12 pcs)','Dairy',450,35,10,4],['Bottled water','Drinks',40,120,30,18],['Orange juice','Drinks',150,25,10,3]];
    const products = rows.map((r, i) => ({ id: 'p' + (i + 1), name: r[0], cat: r[1], sku: 'SM-' + (1001 + i), price: r[2], qty: r[3], min: r[4], incoming: 0 }));
    const tx = [];
    // Illustrative history: 180 days with weekend and summer-drink effects
    for (let n = 179; n >= 0; n--) rows.forEach((r, i) => {
      const date = day(-n), d = new Date(date + 'T12:00'), month = d.getMonth();
      const weekend = [5, 6].includes(d.getDay()) ? 1.35 : 1;
      const summer = r[1] === 'Drinks' && month > 4 && month < 9 ? 1.4 : 1;
      const qty = Math.max(1, Math.round(r[5] * weekend * summer * (0.75 + ((n * 7 + i * 13) % 11) / 20)));
      tx.push({ type: 'sale', pid: 'p' + (i + 1), qty, date, total: qty * r[2] });
      if (n % 7 === 3) tx.push({ type: 'purchase', pid: 'p' + (i + 1), qty: r[5] * 8, supplier: ['Al Amal', 'Atlas Foods'][i % 2], date });
    });
    return { products, tx, chat: [], draft: null };
  },
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.KEY)); } catch { this.data = null; }
    if (!this.data) { this.data = this.seed(); this.save(); }
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch { alert('This browser could not save the data.'); } },
  reset() { this.data = this.seed(); this.save(); },
  product(id) { return this.data.products.find(p => p.id === id); },
  record({ type, pid, qty, supplier, date }) {
    const p = this.product(pid); qty = Number(qty);
    if (!p) throw new Error('Choose a product.');
    if (!Number.isInteger(qty) || qty <= 0) throw new Error('Quantity must be a whole number above 0.');
    if (!date || date > day()) throw new Error('Choose today or an earlier date.');
    if (type === 'sale' && qty > p.qty) throw new Error(`Only ${p.qty} units of ${p.name} are in stock.`);
    if (type === 'purchase' && !supplier?.trim()) throw new Error('Enter the supplier name.');
    p.qty += type === 'sale' ? -qty : qty;
    this.data.tx.push({ type, pid, qty, date, ...(type === 'sale' ? { total: qty * p.price } : { supplier: supplier.trim() }) });
    this.save();
  }
};
