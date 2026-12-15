// توابع مشترک صفحهٔ دانش‌آموز و صفحهٔ معلم
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(it => [it.id, it]));
const MC_BY_CODE = Object.fromEntries(MISCONCEPTIONS.map(m => [m.code, m]));
const FA = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const EN = s => String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();

// ارسال به Apps Script. بدنه به‌صورت text/plain فرستاده می‌شود تا مرورگر درخواست preflight نفرستد.
async function api(action, data) {
  if (!API_URL || API_URL.indexOf('PASTE_') === 0) throw new Error('آدرس Apps Script در config.js تنظیم نشده است.');
  const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data || {})) });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error || 'خطای نامشخص');
  return out;
}

// تشخیص: answers = { itemId: tag انتخاب‌شده }. هر بار که گزینه‌ای با برچسب یک بدفهمی انتخاب شود، یک شاهد برای آن است.
// دو شاهد یا بیشتر ← «تشخیص»، یک شاهد ← «احتمالی».
function diagnose(answers) {
  const count = {};
  Object.values(answers).forEach(tag => { if (tag && tag !== 'OK') count[tag] = (count[tag] || 0) + 1; });
  const result = {};
  MISCONCEPTIONS.forEach(m => {
    const n = count[m.code] || 0;
    result[m.code] = n >= 2 ? 'D' : (n === 1 ? 'P' : '');
  });
  return result;
}

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
