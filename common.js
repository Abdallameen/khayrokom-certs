// ===== إعدادات عامة =====
const SUPABASE_URL = 'https://ilhnidcubbimhbgugexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Cn2x-_pdLz-g_DC9ARvDbQ_IRhg4zjU';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const LINKS = {
  academy: 'https://academy.qj.edu.sa/',
  tutorial: 'https://abdallameen.github.io/Courses_khayrokom/tutorials.html',
  upcoming: 'https://abdallameen.github.io/Courses_khayrokom/index.html',
};

const RATING_OPTIONS = ['ممتاز', 'جيد جدا', 'جيد', 'مقبول', 'ضعيف'];
const RATING_SCORE = { 'ممتاز': 5, 'جيد جدا': 4, 'جيد': 3, 'مقبول': 2, 'ضعيف': 1 };

const baseDir = location.href.replace(/[^/]*([?#].*)?$/, '');
const verifyUrl = (id) => `${baseDir}v.html?id=${id}`;
const courseUrl = (slug) => `${baseDir}c.html?c=${encodeURIComponent(slug)}`;

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ===== رسم الشهادة =====
let _tpl;
function loadTemplate() {
  if (_tpl) return _tpl;
  _tpl = new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = 'template.jpg';
  });
  return _tpl;
}

function fitFont(ctx, text, weight, size, family, maxW) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${family}`; s -= 4; } while (ctx.measureText(text).width > maxW && s > 30);
}

function fmtDate(d) {
  const x = d ? new Date(d) : new Date();
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

/** cert: {id,name,title,trainer,duration,course_date,issued} */
async function renderCertificate(cert) {
  await Promise.all([
    document.fonts.load('800 100px Cairo'), document.fonts.load('700 60px Cairo'),
  ]).catch(() => {});
  const img = await loadTemplate();
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth; cv.height = img.naturalHeight; // 3508 x 2480
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0);
  ctx.direction = 'rtl';
  ctx.textBaseline = 'alphabetic';
  const cx = cv.width / 2;

  // الاسم
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B4561E';
  fitFont(ctx, cert.name, 800, 118, 'Cairo', 2400);
  ctx.fillText(cert.name, cx, 915);

  // اسم البرنامج
  ctx.fillStyle = '#111';
  fitFont(ctx, cert.title, 800, 100, 'Cairo', 2700);
  ctx.fillText(cert.title, cx, 1185);

  // المدرب والمدة
  ctx.textAlign = 'right';
  ctx.fillStyle = '#222';
  fitFont(ctx, cert.trainer || '', 700, 64, 'Cairo', 1300);
  ctx.fillText(cert.trainer || '', 2585, 1488);
  ctx.font = '700 64px Cairo';
  ctx.fillText(cert.duration || '', 2585, 1605);

  // قدم عن بعد
  ctx.textAlign = 'center';
  ctx.font = '600 40px Cairo';
  ctx.fillStyle = '#333';
  ctx.fillText('قدم هذا البرنامج عن بعد', 3200, 2392);

  // التاريخ
  ctx.direction = 'ltr';
  ctx.font = '64px "Times New Roman", serif';
  ctx.fillStyle = '#222';
  ctx.fillText(fmtDate(cert.course_date || cert.issued), 2580, 2165);

  // QR
  if (window.qrcode) {
    const qr = qrcode(0, 'M');
    qr.addData(verifyUrl(cert.id));
    qr.make();
    const n = qr.getModuleCount(), size = 420, x0 = 2970, y0 = 1870, m = size / n;
    ctx.fillStyle = '#fff'; ctx.fillRect(x0 - 12, y0 - 12, size + 24, size + 24);
    ctx.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) ctx.fillRect(x0 + c * m, y0 + r * m, Math.ceil(m), Math.ceil(m));
  }
  return cv;
}

function downloadPNG(cv, name) {
  const a = document.createElement('a');
  a.href = cv.toDataURL('image/jpeg', 0.92);
  a.download = `شهادة - ${name}.jpg`;
  a.click();
}

function downloadPDF(cv, name) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 297, 210);
  pdf.save(`شهادة - ${name}.pdf`);
}
