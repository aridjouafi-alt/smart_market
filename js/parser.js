// Simulated NLP. To use a real LLM later, replace parseMessage with an async call
// that returns the same shape: {type, pid, qty, supplier, date}.
function parseMessage(text, products) {
  const words = { one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,hundred:100 };
  const t = text.toLowerCase().replace(/[a-z]+/g, w => words[w] ?? w);
  const type = /\b(sold|sell|sale)\b/.test(t) ? 'sale' : /\b(received?|add(ed)?|bought|purchased?|delivered|restock(ed)?)\b/.test(t) ? 'purchase' : null;
  const alias = { 'milk (1l)':/\bmilk\b/, yogurt:/yogh?urt/, bread:/bread|loaf|loaves/, 'eggs (12 pcs)':/\beggs?\b/, 'bottled water':/\bwater\b/, 'orange juice':/orange|juice/ };
  const product = products.find(p => (alias[p.name.toLowerCase()] || { test: s => s.includes(p.name.toLowerCase()) }).test(t));
  const qty = t.replace(/\(.*?\)|\b1\s?l\b/g, '').match(/\b\d+\b/)?.[0];
  const supplier = text.match(/(?:from\s+(?:the\s+)?(?:supplier\s+)?|supplier\s+)(.+?)(?=\s+(?:today|yesterday)\b|[.,!?]|$)/i)?.[1];
  const date = new Date(); if (/yesterday/.test(t)) date.setDate(date.getDate() - 1);
  return { type, pid: product?.id || '', qty: qty ? Number(qty) : '', supplier: supplier || '', date: date.toLocaleDateString('en-CA') };
}
if (typeof module !== 'undefined') module.exports = parseMessage;
