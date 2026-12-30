// Translations: "English|Arabic|Darija" (empty Darija = same as Arabic)
const LANG = (() => { try { return localStorage.getItem('sm-lang') || 'en'; } catch { return 'en'; } })();
const DICT = {};
`Overview|الرئيسية|
Management|الإدارة|التسيير
AI Assistant|المساعد الذكي|
AI Forecast & Analytics|التوقعات والتحليلات|
This website is a simulation of the software needed in the prototype.|هذا الموقع محاكاة للبرنامج المطلوب في النموذج الأولي.|هاد الموقع محاكاة للبرنامج اللي نحتاجوه في النموذج الأولي.
Your supermarket today. Sample data, prices in DA.|متجرك اليوم. بيانات تجريبية والأسعار بالدينار.|الحانوت تاعك اليوم. معطيات تجريبية والسوام بالدينار.
Add product|إضافة منتج|زيد منتوج
Record sale|تسجيل بيع|سجل بيعة
Open AI assistant|فتح المساعد الذكي|حل المساعد الذكي
Total products|عدد المنتجات|
Inventory value|قيمة المخزون|قيمة السلعة
Today's sales|مبيعات اليوم|المبيعات تاع اليوم
Low-stock products|منتجات قليلة المخزون|سلعة قريب تخلاص
Stock by product|المخزون حسب المنتج|
Best sellers, last 30 days|الأكثر مبيعا خلال 30 يوما|اللي تباعو بزاف في 30 يوم
Recent transactions|آخر العمليات|
In stock|متوفر|كاين
Low stock|مخزون منخفض|قريب يخلاص
Out of stock|نفد المخزون|خلاص
Minimum|الحد الأدنى|
Minimum stock|الحد الأدنى للمخزون|
Date|التاريخ|
Type|النوع|
Product|المنتج|المنتوج
Qty|الكمية|
Quantity|الكمية|
Units|الوحدات|
Total / supplier|المجموع / المورد|
Sale|بيع|
Purchase|شراء|شرية
Manual operations. No assistant needed.|عمليات يدوية دون الحاجة إلى المساعد.|خدمة باليد بلا ما تحتاج المساعد.
Products and inventory|المنتجات والمخزون|المنتوجات والسلعة
Sales|المبيعات|
Purchases|المشتريات|
QR codes|رموز QR|
Products|المنتجات|المنتوجات
Search name or SKU|ابحث بالاسم أو الرمز|حوس بالاسم ولا الكود
All categories|كل الفئات|
Category|الفئة|
SKU|الرمز|الكود
Price|السعر|السومة
Price (DA)|السعر (دج)|السومة (دج)
Min|الأدنى|
Status|الحالة|
Actions|الإجراءات|
Edit|تعديل|بدل
Update stock|تحديث المخزون|
Delete|حذف|امحي
Confirm delete|تأكيد الحذف|أكد المحي
Add sale|إضافة بيع|زيد بيعة
Add purchase|إضافة شراء|زيد شرية
Sales history (latest 12)|سجل المبيعات (آخر 12)|
Purchase history (latest 12)|سجل المشتريات (آخر 12)|
Record a sale|تسجيل عملية بيع|سجل بيعة
Record incoming stock|تسجيل استلام سلعة|سجل السلعة اللي دخلت
Check the details, then confirm|راجع المعلومات ثم أكد|شوف المعلومات ومبعد أكد
Operation|العملية|
Purchase (stock received)|شراء (استلام سلعة)|
Choose a product|اختر منتجا|خير منتوج
Supplier (purchases)|المورد (للمشتريات)|
Supplier name|اسم المورد|
Confirm|تأكيد|أكد
Cancel|إلغاء|بطل
Close|إغلاق|سكر
Save product|حفظ المنتج|سجل المنتوج
Edit product|تعديل المنتج|
Product name|اسم المنتج|
Incoming orders|طلبيات في الطريق|
Scan QR|مسح رمز QR|سكاني QR
Or upload a QR image|أو ارفع صورة الرمز|ولا حط تصويرة QR
Or simulate a scan (prototype)|أو محاكاة المسح (نموذج)|
Choose a product QR|اختر رمز منتج|
View QR code|عرض الرمز|شوف QR
Product QR codes (prototype)|رموز المنتجات (نموذج أولي)|
Simulate scan|محاكاة المسح|
Prototype: the scan is simulated, no scanner hardware is connected.|نموذج أولي: المسح محاكاة ولا يوجد جهاز ماسح.|
Simulated assistant (English). Nothing is saved until you press Confirm.|مساعد تجريبي. لا يحفظ شيء قبل الضغط على تأكيد.|مساعد تجريبي. والو ما يتسجل حتى تأكد.
Tell me what you sold or received.|أخبرني ماذا بعت أو استلمت.|قولي واش بعت ولا واش دخلك.
Type a sale or delivery|اكتب عملية بيع أو استلام|اكتب واش بعت ولا واش دخلك
Send|إرسال|ابعث
Clear|مسح|امسح
Voice input|إدخال صوتي|
Review pending operation|مراجعة العملية المعلقة|
Operation confirmed and saved.|تم تأكيد العملية وحفظها.|
Cancelled. Inventory was not changed.|تم الإلغاء ولم يتغير المخزون.|بطلنا، المخزون ما تبدلش.
I could not tell if this is a sale or a delivery. Try “We sold 5 bread”.|لم أعرف هل هو بيع أم استلام. جرب: بعنا 5 خبز.|ما فهمتش بيع ولا دخلة. جرب: بعنا 5 خبزات.
We received 50 bottles of milk today from supplier Al Amal.|استلمنا اليوم 50 قارورة حليب من المورد الأمل.|جانا اليوم 50 قرعة حليب من عند الأمل.
We sold 20 bottles of milk.|بعنا 20 قارورة حليب.|بعنا 20 قرعة حليب.
We received 30 boxes of eggs from supplier X.|استلمنا 30 علبة بيض من المورد X.|دخلولنا 30 باكية بيض من عند X.
Add 15 bottles of orange juice to inventory.|أضف 15 قارورة عصير برتقال إلى المخزون.|زيد 15 قرعة عصير للمخزون.
We sold 10 loaves of bread.|بعنا 10 أرغفة خبز.|بعنا 10 خبزات.
Premium subscription|اشتراك مميز|
Prototype simulation on illustrative data, not a trained AI model.|محاكاة على بيانات توضيحية وليست نموذج ذكاء اصطناعي مدربا.|
Predicted demand (units)|الطلب المتوقع (وحدات)|
May run out|قد ينفد|يقدر يخلاص
Excess inventory|مخزون زائد|
Units to order|وحدات للطلب|
Recommendations|التوصيات|
No orders needed for this period.|لا حاجة للطلب في هذه الفترة.|ما كاين حتى طلبية في هاد المدة.
Forecast table|جدول التوقعات|
Demand|الطلب|
Safety|الاحتياط|
Stock|المخزون|
Incoming|في الطريق|
Order|الطلب المقترح|
Reorder date|تاريخ إعادة الطلب|
Risk|المخاطر|
Not needed|غير لازم|ما يلزمش
Excess|فائض|
OK|جيد|مليح
Order = demand + safety stock − current stock − incoming (never below 0).|الطلب = الطلب المتوقع + الاحتياط − المخزون الحالي − الطلبيات القادمة.|
Sales, last 7 days (DA)|مبيعات آخر 7 أيام (دج)|
Sales, last 30 days (DA)|مبيعات آخر 30 يوما (دج)|
Monthly trend and season (units, current month partial)|الاتجاه الشهري والموسمي (الشهر الحالي غير مكتمل)|
Inventory movements by week|حركة المخزون أسبوعيا|
Weekly pattern (average units)|النمط الأسبوعي (متوسط الوحدات)|
Product demand forecast|توقع الطلب لكل منتج|
Product performance, last 30 days|أداء المنتجات خلال 30 يوما|
Revenue|المداخيل|
All products|كل المنتجات|
Drinks|المشروبات|
Dairy|الألبان|
Bakery|المخبوزات|الخبز
Received|المستلم|
Sold|المباع|
7 days|7 أيام|
30 days|30 يوما|
3 weeks ago|قبل 3 أسابيع|
2 weeks ago|قبل أسبوعين|
Last week|الأسبوع الماضي|
This week|هذا الأسبوع|
Sun|الأحد|
Mon|الاثنين|
Tue|الثلاثاء|
Wed|الأربعاء|
Thu|الخميس|
Fri|الجمعة|
Sat|السبت|
Milk (1L)|حليب (1ل)|
Yogurt|ياغورت|
Bread|خبز|
Eggs (12 pcs)|بيض (12 حبة)|
Bottled water|ماء معبأ|قرعة ما
Orange juice|عصير برتقال|
Saved. Inventory updated.|تم الحفظ وتحديث المخزون.|تسجلت والمخزون تبدل.
Product saved.|تم حفظ المنتج.|
Product deleted.|تم حذف المنتج.|
Choose a product.|اختر منتجا.|خير منتوج.
Quantity must be a whole number above 0.|يجب أن تكون الكمية عددا صحيحا أكبر من 0.|
Enter the supplier name.|أدخل اسم المورد.|دخل اسم المورد.
Type a message first.|اكتب رسالة أولا.|
Listening. Speak, then press Send.|أستمع، تكلم ثم اضغط إرسال.|راني نسمع، أهدر ومبعد ابعث.
Voice input is not supported here. Please type instead.|الإدخال الصوتي غير مدعوم هنا، اكتب من فضلك.|`.split('\n').forEach(line => { const [en, ar, dz] = line.split('|'); DICT[en] = LANG === 'ar' ? ar : dz || ar; });

const RULES = [
  [/^Next (\d+) days$/, 'الأيام الـ$1 القادمة'],
  [/^Total: (.*)$/, 'المجموع: $1'],
  [/^Restock soon: (.*)$/, 'يجب التزويد قريبا: $1'],
  [/^Pause reordering: (.*)\.$/, 'أوقف الطلب مؤقتا: $1.'],
  [/^Order$/, 'اطلب'],
  [/^units of (.*) by (\S+)\. Current stock lasts about (\d+) days\.$/, 'وحدة من $1 قبل $2. المخزون الحالي يكفي حوالي $3 أيام.'],
  [/^(.*) \((\d+) in stock\)$/, '$1 (المتوفر $2)'],
  [/^Scanned (.*)$/, 'تم مسح $1'],
  [/^Only (\d+) units of (.*) are in stock\.$/, 'المتوفر من $2 هو $1 فقط.']
];
function tr(value) {
  const key = String(value).trim();
  if (LANG === 'en' || !key) return value;
  if (DICT[key]) return String(value).replace(key, () => DICT[key]);
  let out = key;
  for (const [re, to] of RULES) if (re.test(out)) { out = out.replace(re, to); break; }
  Object.keys(DICT).filter(k => /^(Milk|Yogurt|Bread|Eggs|Bottled|Orange)/.test(k) && k.length < 20).forEach(k => out = out.split(k).join(DICT[k]));
  out = out.replace(/(\d) DA\b/g, '$1 دج');
  return out === key ? value : String(value).replace(key, () => out);
}
function translateNode(node) {
  if (node.nodeType === 3) {
    if (node.parentElement?.closest('.msg.user, script')) return;
    const t = tr(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t;
  } else if (node.nodeType === 1) {
    ['placeholder', 'aria-label'].forEach(a => node.hasAttribute(a) && node.setAttribute(a, tr(node.getAttribute(a))));
    node.childNodes.forEach(translateNode);
  }
}
document.documentElement.lang = LANG === 'en' ? 'en' : 'ar';
document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
if (LANG !== 'en') {
  translateNode(document.body);
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(translateNode))).observe(document.body, { childList: true, subtree: true });
}
document.querySelectorAll('[data-lang]').forEach(b => {
  b.className = b.dataset.lang === LANG ? 'sm gold' : 'sm alt';
  b.onclick = () => { try { localStorage.setItem('sm-lang', b.dataset.lang); } catch {} location.reload(); };
});
