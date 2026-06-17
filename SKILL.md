# مهارة: عروض سعر — Pricing Proposals

## متى تستخدمها
عندما يطلب أحمد إنشاء عرض سعر PDF احترافي لعميل — موقع، تطبيق، خدمة تقنية.

## المخرجات
ملف PDF احترافي بتصميم عصري (خط Cairo، ألوان كحلي + ذهبي، غلاف كامل، صفحات داخلية بخلفية فاتحة).

## الأدوات
- **Puppeteer** (مثبت globally) — لتحويل HTML إلى PDF مع Chromium حقيقي
- **مكتب pymupdf (fitz)** — للتحقق من الصفحات ومعاينتها
- **Google Fonts — Cairo** — خط عربي احترافي (أوزان 300, 400, 600, 700, 800)

---

## خطوات العمل

### 1. بناء HTML التصميم
اكتب ملف HTML كامل في `/home/xmood/.openclaw/workspace/gts-proposal.html` (أو اسم مناسب للمشروع) بالخصائص التالية:

#### لغة التصميم (لازم تلتزم فيها)
| العنصر | القيمة |
|---|---|
| الخط الأساسي | **Cairo** من Google Fonts |
| لون الخلفية الداخلية | أبيض (الصفحات تستخدم `@page` مع `margin`) |
| لون الغلاف | `#1B2A4A` (كحلي داكن) |
| اللون التمييزي | `#C8963E` (ذهبي) |
| ترويسة الجداول | `#1B2A4A` مع نص أبيض |
| صفوف الجداول | أبيض + `#F4F4F4` (متناوبة) |
| الكروت/البطاقات | خلفية بيضاء + border `#E5E5E5` + border-radius: 6px |
| تذييل الصفحات | `@bottom-center` في CSS `@page` |

#### هيكل الصفحات
```
1. غلاف (page: cover; margin: 0) — full-bleed
2. تحليل الوضع الحالي
3. الحل المقترح + المكونات + متطلبات البدء
4-5. المسارات التقنية (بطاقات)
6-7. نطاق العمل (timeline + تسليمات)
8. هيكل الأسعار
9. لماذا العمل معي + التواصل
```

#### عناصر التصميم الأساسية
```css
/* الغلاف — full-bleed كحلي */
.cover {
  page: cover;
  width: 210mm; height: 297mm;
  background: #1B2A4A;
  /* + دوائر شفافة ::before/::after للزخرفة */
}

/* @page للصفحات الداخلية */
@page {
  size: A4;
  margin: 18mm 20mm 26mm 20mm;
  @bottom-center {
    content: "اسم الشركة — عرض سعر تقني — تاريخ";
    font-size: 7.5pt; color: #999;
    font-family: 'Cairo', sans-serif;
  }
}
@page cover { margin: 0; @bottom-center { content: none; } }

/* العناوين */
h2.section {
  color: #1B2A4A;
  border-bottom: 2px solid #C8963E;
}
h2.section .num {
  font-size: 36pt; font-weight: 300;
  color: #C8963E; opacity: 0.3;
}

/* الجداول */
th { background: #1B2A4A; color: #fff; }
td { background: #fff; border-bottom: 1px solid #E0E0E0; }
tr:nth-child(even) td { background: #F4F4F4; }

/* بطاقات الخيارات */
.option-card {
  background: #fff; border-radius: 6px;
  border: 1px solid #E5E5E5;
  page-break-inside: avoid;
}
.option-card .price-tag {
  background: #C8963E; color: #fff;
  border-radius: 4px;
}

/* الخط الزمني */
.timeline-item {
  border-right: 2px solid #1B2A4A;
  page-break-inside: avoid;
}
.timeline-item .period {
  background: #C8963E; color: #fff;
  border-radius: 3px;
}

/* فواصل الصفحات */
.pb { page-break-before: always; }
```

### 2. توليد PDF
ملف `generate-pdf.js`:
```js
const puppeteer = require('/home/xmood/.npm-global/lib/node_modules/puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  const html = fs.readFileSync('/home/xmood/.openclaw/workspace/gts-proposal.html', 'utf8');
  await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 1500));
  await page.pdf({
    path: '/home/xmood/.openclaw/workspace/GTS_Transport_Proposal.pdf',
    format: 'A4',
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    printBackground: true,
    displayHeaderFooter: false
  });
  await browser.close();
  console.log('DONE');
})();
```

شغّل: `node generate-pdf.js`

### 3. التحقق من النتيجة
```bash
python3 -c "
import fitz
doc = fitz.open('GTS_Transport_Proposal.pdf')
print(f'Pages: {doc.page_count}')
for i in range(doc.page_count):
    text = doc[i].get_text().strip()[:60]
    print(f'  Page {i+1}: {text}')
doc.close()
"
```

---

## نصائح مهمة

1. **Cairo font**: استخدم `<link>` لـ Google Fonts قبل الـ `<style>` عشان يتحمل في Puppeteer
2. **الفوتر**: استخدم CSS `@bottom-center` — لا تستخدم Puppeteer `displayHeaderFooter`
3. **فواصل الصفحات**: استخدم `<div class="pb"></div>` قبل كل قسم جديد — لا تستخدم div ثابت الارتفاع
4. **منع الانقسام**: استخدم `page-break-inside: avoid` على الجداول والبطاقات والـ timeline items
5. **الغلاف full-bleed**: `@page cover { margin: 0; }` مع `page: cover;` في CSS
6. **هامش Puppeteer**: استخدم `margin: { top: '0', right: '0', bottom: '0', left: '0' }` — margins تتحكم فيها CSS
7. **الخط العربي**: Cairo يحتاج أوزان متعددة (`300;400;600;700;800`) عشان العناوين والنصوص

---

## التخصيص السريع

### تغيير العميل
- اسم الشركة في العنوان والغلاف والتذييل
- تحليل الموقع الحالي (قسم 01)
- متطلبات البدء (قسم 02)

### تغيير الألوان (إذا العميل عنده هوية مختلفة)
- `#1B2A4A` → لون الغلاف والجداول والعناوين
- `#C8963E` → اللون التمييزي (الذهبي)

### تغيير المسارات التقنية
- عدل البطاقات في قسم 03
- عدل الأسعار في قسم 05

---

## المستودع على GitHub
https://github.com/Xmood96/openclaw-skill-pricing-proposal

## الملفات المتعلقة
- `skills/pricing-proposal/SKILL.md` — هذا الملف
- `/home/xmood/.openclaw/workspace/gts-proposal.html` — آخر نسخة من القالب
- `/home/xmood/.openclaw/workspace/generate-pdf.js` — سكريبت التوليد
- `/home/xmood/.openclaw/workspace/GTS_Transport_Proposal.pdf` — آخر PDF مولّد
