// Simulated NLP. To use a real LLM later, replace parseMessage with an async call
// that returns the same shape: {type, pid, qty, supplier, date}.
function parseMessage(text, products) {
  if (/[\u0600-\u06FF]/.test(text)) return parseArabic(text, products);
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
// Arabic and Algerian Darija
function parseArabic(text, products) {
  const clean = s => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const t = clean(text).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const words = t.split(/[\s.,،!؟?]+/);
  const has = list => words.some(w => list.split(' ').some(k => w === k || w === 'و' + k));
  const type = has('بعنا بعت بيع تباع تباعو خرجنا خرج') ? 'sale'
    : has('استلمنا استلمت وصلنا وصلتنا وصلونا اشترينا شرينا جانا جاتنا جاونا دخلنا دخل دخلت دخلولنا جابولنا جابلنا اضف زيد زدنا') ? 'purchase' : null;
  const alias = { 'Milk (1L)': /حليب/, Yogurt: /ياغورت|ياوورت|يوغ|زبادي/, Bread: /خبز|رغيف|ارغفه/, 'Eggs (12 pcs)': /بيض/, 'Bottled water': /(^|\s)(ال)?(ماء|ما|مياه)(\s|[.،]|$)/, 'Orange juice': /عصير/ };
  const product = products.find(p => alias[p.name]?.test(t) || t.includes(clean(p.name)));
  const numbers = { واحد:1, زوج:2, اثنين:2, ثلاثه:3, تلاته:3, اربعه:4, خمسه:5, سته:6, سبعه:7, ثمانيه:8, تمنيه:8, تسعه:9, عشره:10, عشر:10, خمسطاش:15, خمسطاعش:15, عشرين:20, عشرون:20, ثلاثين:30, ثلاثون:30, تلاتين:30, اربعين:40, اربعون:40, خمسين:50, خمسون:50, ميه:100, مئه:100, مايه:100 };
  let qty = t.replace(/\(.*?\)/g, '').match(/\d+/)?.[0] || '';
  if (!qty) qty = words.reduce((sum, w) => sum + (numbers[w] || numbers[w.replace(/^و/, '')] || 0), 0) || '';
  const end = '(?=\\s+(?:اليوم|اليوما|امس|أمس|البارح|البارحة)|[.,،!؟?]|$)';
  const supplier = (text.match(new RegExp('(?:من\\s+عند|من\\s+المورد|من\\s+شركة|المورد)\\s+(?:المورد\\s+)?(.+?)' + end))
    || text.match(new RegExp('(?:^|\\s)من\\s+(?!(?:ال)?(?:حليب|خبز|بيض|ماء|عصير|ياغورت))(.+?)' + end)))?.[1] || '';
  const date = new Date(); if (/(^|\s)(امس|البارح|البارحه)(\s|$)/.test(t)) date.setDate(date.getDate() - 1);
  return { type, pid: product?.id || '', qty: qty ? Number(qty) : '', supplier, date: date.toLocaleDateString('en-CA') };
}
if (typeof module !== 'undefined') module.exports = parseMessage;
