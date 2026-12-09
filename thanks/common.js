// ===== إعدادات عامة =====
const SUPABASE_URL = 'https://ilhnidcubbimhbgugexb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Cn2x-_pdLz-g_DC9ARvDbQ_IRhg4zjU';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ===== إعدادات إرسال البريد المجاني (EmailJS) =====
// بعد إنشاء حساب مجاني في https://www.emailjs.com ضع القيم الثلاث هنا:
const EMAILJS_CONFIG = {
  publicKey: '',   // مثال: 'aBcDeFgHiJkLmNoP'
  serviceId: '',   // مثال: 'service_xxxxxxx'
  templateId: '',  // مثال: 'template_xxxxxxx'
};

const LINKS = {
  academy: 'https://academy.qj.edu.sa/',
  tutorial: 'https://abdallameen.github.io/Courses_khayrokom/tutorials.html',
  upcoming: 'https://abdallameen.github.io/Courses_khayrokom/index.html',
};

const baseDir = location.href.replace(/[^/]*([?#].*)?$/, '');
const verifyUrl = (id) => `${baseDir}v.html?id=${id}`;

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtDate(d) {
  const x = d ? new Date(d) : new Date();
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

// ===== تحميل القوالب =====
const _tplCache = {};
function loadImage(src) {
  if (_tplCache[src]) return _tplCache[src];
  _tplCache[src] = new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
  return _tplCache[src];
}

function fitFont(ctx, text, weight, size, family, maxW, minSize = 24) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
    s -= 2;
  } while (s > minSize);
  return s;
}

function drawQR(ctx, url, x0, y0, size) {
  if (!window.qrcode) return;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const m = size / n;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x0 - 8, y0 - 8, size + 16, size + 16);
  ctx.fillStyle = '#000';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(x0 + c * m, y0 + r * m, Math.ceil(m), Math.ceil(m));
      }
    }
  }
}

/**
 * الشهادة الأولى: دورة إقراء مقرئ (1280 x 916)
 * تتغير تلقائياً حسب الجنس:
 * - ذكر: الأستاذ: [الاسم] / لمشاركته في نجاح دورة إقراء مقرئ
 * - أنثى: الأستاذة: [الاسم] / لمشاركتها في نجاح دورة إقراء مقرئ
 * - السطر الأخير يبقى كما هو بدون تعديل
 */
async function renderIqraCertificate(cert) {
  await Promise.all([
    document.fonts.load('800 54px Cairo'),
    document.fonts.load('700 34px Cairo'),
  ]).catch(() => {});

  const img = await loadImage('template_iqra.jpg');
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const isFemale = cert.gender === 'female';
  const prefix = isFemale ? 'الأستاذة: ' : 'الأستاذ: ';
  const name = cert.full_name || cert.name || '';
  const line2 = isFemale
    ? 'لمشاركتها في نجاح دورة إقراء مقرئ'
    : 'لمشاركته في نجاح دورة إقراء مقرئ';

  const cx = cv.width / 2;
  ctx.direction = 'rtl';
  ctx.textBaseline = 'alphabetic';

  // رسم اللقب + الاسم بلونين متناسقين ومتوسطين في السطر
  let fontSize = 52;
  while (fontSize > 26) {
    ctx.font = `800 ${fontSize}px Cairo`;
    if (ctx.measureText(prefix + name).width <= 880) break;
    fontSize -= 2;
  }
  ctx.font = `800 ${fontSize}px Cairo`;
  const wPrefix = ctx.measureText(prefix).width;
  const wName = ctx.measureText(name).width;
  const totalW = wPrefix + wName;
  const startRight = cx + totalW / 2;

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1d3c4c';
  ctx.fillText(prefix, startRight, 392);

  ctx.fillStyle = '#c41212';
  ctx.fillText(name, startRight - wPrefix, 392);

  // سطر المشاركة (لمشاركته / لمشاركتها)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1d3c4c';
  fitFont(ctx, line2, 800, 34, 'Cairo', 820, 22);
  ctx.fillText(line2, cx, 476);

  // QR للتحقق
  if (cert.id) {
    drawQR(ctx, verifyUrl(cert.id), 95, 735, 110);
  }

  return cv;
}

/**
 * الشهادة الثانية: شهادة وفاء (2400 x 1790)
 */
async function renderWafaCertificate(cert) {
  await Promise.all([
    document.fonts.load('800 84px Cairo'),
  ]).catch(() => {});

  const img = await loadImage('template_wafa.jpg');
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const name = cert.full_name || cert.name || '';
  const cx = cv.width / 2;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#7c6340';
  fitFont(ctx, name, 800, 78, 'Cairo', 1020, 36);
  ctx.fillText(name, cx, 854);

  // QR للتحقق
  if (cert.id) {
    drawQR(ctx, verifyUrl(cert.id), 195, 1435, 175);
  }

  return cv;
}

// ===== تحميل PDF و PNG =====
function downloadPNG(cv, filename) {
  const a = document.createElement('a');
  a.download = `${filename}.png`;
  a.href = cv.toDataURL('image/png');
  a.click();
}

function downloadPDF(cv, filename) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [cv.width, cv.height],
    hotfixes: ['px_scaling'],
  });
  pdf.addImage(cv.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, cv.width, cv.height);
  pdf.save(`${filename}.pdf`);
}

// ===== إرسال البريد عبر EmailJS =====
async function sendCertEmail(cert, email) {
  if (!EMAILJS_CONFIG.publicKey || !EMAILJS_CONFIG.serviceId || !EMAILJS_CONFIG.templateId) {
    return { sent: false, reason: 'not_configured' };
  }
  if (!window.emailjs) {
    return { sent: false, reason: 'sdk_missing' };
  }
  try {
    emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
    const isFemale = cert.gender === 'female';
    await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
      to_email: email,
      to_name: cert.full_name,
      title_prefix: isFemale ? 'الأستاذة' : 'الأستاذ',
      cert_no: String(cert.cert_no || ''),
      cert_link: verifyUrl(cert.id),
      platform_link: LINKS.academy,
    });
    if (cert.id) {
      await sb.rpc('mark_thanks_email_sent', { p_id: cert.id }).catch(() => {});
    }
    return { sent: true };
  } catch (err) {
    console.error('EmailJS error:', err);
    return { sent: false, reason: 'error' };
  }
}
