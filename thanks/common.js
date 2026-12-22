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

  const img = await loadImage('template_iqra.jpg?v=2');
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

  // سطر الدعاء (ينفع به / ينفع بها)
  const line3 = isFemale
    ? 'سائلاً المولى عز وجل أن ينفع بها الإسلام والمسلمين'
    : 'سائلاً المولى عز وجل أن ينفع به الإسلام والمسلمين';
  ctx.fillStyle = '#787878';
  fitFont(ctx, line3, 600, 32, 'Cairo', 900, 20);
  ctx.fillText(line3, cx, 572);

  return cv;
}

const WAFA_THEMES = {
  gold:    { filter: 'none', nameColor: '#7c6340', badgeBg: '#f6eedc', badgeText: '#6b4f23' },
  emerald: { filter: 'hue-rotate(65deg) saturate(1.15)', nameColor: '#1b5e20', badgeBg: '#e8f5e9', badgeText: '#1b5e20' },
  navy:    { filter: 'hue-rotate(175deg) saturate(1.1) brightness(0.97)', nameColor: '#1a365d', badgeBg: '#e8eef7', badgeText: '#1a365d' },
};

/**
 * الشهادة الثانية: شهادة وفاء (2400 x 1790)
 * تدعم:
 * - 3 ألوان للقالب (gold / emerald / navy)
 * - اسم الدورة والتاريخ (اختياري)
 * - المسمى الوظيفي: رئيس قسم البرامج المركزية فوق أ. محمد بن أحمد حدادي
 */
async function renderWafaCertificate(cert) {
  await Promise.all([
    document.fonts.load('800 84px Cairo'),
    document.fonts.load('700 36px Cairo'),
  ]).catch(() => {});

  const img = await loadImage('template_wafa.jpg?v=2');
  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext('2d');

  const theme = WAFA_THEMES[cert.theme] || WAFA_THEMES.gold;
  ctx.save();
  ctx.filter = theme.filter;
  ctx.drawImage(img, 0, 0);
  ctx.restore();

  const name = cert.full_name || cert.name || '';
  const cx = cv.width / 2;
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // الاسم
  ctx.fillStyle = theme.nameColor;
  fitFont(ctx, name, 800, 78, 'Cairo', 1020, 36);
  ctx.fillText(name, cx, 854);

  // اسم الدورة / المبادرة والتاريخ (إن وُجد)
  const prog = (cert.program_name || '').trim();
  const pDate = (cert.program_date || '').trim();
  if (prog || pDate) {
    const infoText = prog && pDate
      ? `نظير جهودكم في: ${prog}  •  ${pDate}`
      : prog ? `نظير جهودكم في: ${prog}` : pDate;
    ctx.font = '700 34px Cairo';
    const tw = Math.min(ctx.measureText(infoText).width + 70, 1750);
    ctx.fillStyle = theme.badgeBg;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, 898, tw, 52, 26);
    ctx.fill();
    ctx.fillStyle = theme.badgeText;
    fitFont(ctx, infoText, 700, 34, 'Cairo', 1680, 22);
    ctx.fillText(infoText, cx, 935);
  }

  // "بكل الحب والتقدير،" في المنتصف
  ctx.fillStyle = '#111111';
  ctx.font = '700 48px Cairo';
  ctx.fillText('بكل الحب والتقدير،', cx, 1435);

  // المسمى الوظيفي فوق أ. محمد بن أحمد حدادي بنفس خط وعرض الاسم
  ctx.fillStyle = '#111111';
  ctx.font = '800 42px Cairo';
  ctx.fillText('رئيس قسم البرامج المركزية', 600, 1455);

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

/**
 * ملصق التكريم — مقاس A5 عمودي (148mm × 210mm) بدقة 300 DPI (1748 × 2480)
 * يطابق تصميم الملصق المرفق مع التعديلات المطلوبة:
 * - العنوان: إقراء مقرئ
 * - التاريخ: 29 / 6 / 1448 هـ
 * - الاسم المتغير باللون الأحمر في الأسفل
 */
async function renderHonorStickerA5(cert) {
  await Promise.all([
    document.fonts.load('800 120px Cairo'),
    document.fonts.load('700 64px Cairo'),
    document.fonts.load('600 44px Cairo'),
  ]).catch(() => {});

  const W = 1748, H = 2480, cx = W / 2;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // خلفية بيضاء نقية للطباعة
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // دالة رسم الأقواس الزخرفية (أخضر داكن + ذهبي) أعلى وأسفل الملصق
  function drawCornerArcs(yTop, flipY) {
    ctx.save();
    if (flipY) {
      ctx.translate(0, yTop);
      ctx.scale(1, -1);
      ctx.translate(0, -yTop);
    }
    // قوس يمين أخضر داكن
    ctx.beginPath();
    ctx.moveTo(W - 90, yTop + 175);
    ctx.quadraticCurveTo(W - 220, yTop + 60, W - 460, yTop + 18);
    ctx.lineTo(W - 430, yTop + 55);
    ctx.quadraticCurveTo(W - 230, yTop + 95, W - 90, yTop + 210);
    ctx.closePath();
    ctx.fillStyle = '#18422a';
    ctx.fill();

    // قوس يمين ذهبي
    ctx.beginPath();
    ctx.moveTo(W - 90, yTop + 210);
    ctx.quadraticCurveTo(W - 240, yTop + 105, W - 510, yTop + 50);
    ctx.lineTo(W - 490, yTop + 76);
    ctx.quadraticCurveTo(W - 245, yTop + 130, W - 90, yTop + 235);
    ctx.closePath();
    ctx.fillStyle = '#d4af37';
    ctx.fill();

    // قوس يسار أخضر داكن
    ctx.beginPath();
    ctx.moveTo(90, yTop + 175);
    ctx.quadraticCurveTo(220, yTop + 60, 460, yTop + 18);
    ctx.lineTo(430, yTop + 55);
    ctx.quadraticCurveTo(230, yTop + 95, 90, yTop + 210);
    ctx.closePath();
    ctx.fillStyle = '#18422a';
    ctx.fill();

    // قوس يسار ذهبي
    ctx.beginPath();
    ctx.moveTo(90, yTop + 210);
    ctx.quadraticCurveTo(240, yTop + 105, 510, yTop + 50);
    ctx.lineTo(490, yTop + 76);
    ctx.quadraticCurveTo(245, yTop + 130, 90, yTop + 235);
    ctx.closePath();
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.restore();
  }

  // الأقواس العلوية
  drawCornerArcs(130, false);

  // شريط ذهبي علوي: "هدايا المشاركون في النجاح"
  const ribW = 1040, ribH = 118, ribX = cx - ribW / 2, ribY = 235;
  // أطراف الشريط
  ctx.fillStyle = '#b89225';
  ctx.beginPath();
  ctx.moveTo(ribX - 75, ribY + 24);
  ctx.lineTo(ribX + 20, ribY + 24);
  ctx.lineTo(ribX + 20, ribY + ribH + 14);
  ctx.lineTo(ribX - 75, ribY + ribH + 14);
  ctx.lineTo(ribX - 38, ribY + ribH / 2 + 19);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(ribX + ribW + 75, ribY + 24);
  ctx.lineTo(ribX + ribW - 20, ribY + 24);
  ctx.lineTo(ribX + ribW - 20, ribY + ribH + 14);
  ctx.lineTo(ribX + ribW + 75, ribY + ribH + 14);
  ctx.lineTo(ribX + ribW + 38, ribY + ribH / 2 + 19);
  ctx.closePath();
  ctx.fill();

  // جسم الشريط الذهبي
  const grad = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY + ribH);
  grad.addColorStop(0, '#e8cd72');
  grad.addColorStop(0.5, '#f6e49e');
  grad.addColorStop(1, '#d4af37');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(ribX, ribY, ribW, ribH, 24);
  ctx.fill();
  ctx.strokeStyle = '#c59d2a';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1d3c4c';
  ctx.font = '800 62px Cairo';
  ctx.fillText('هدايا المشاركون في النجاح', cx, ribY + ribH / 2 + 4);

  // نجمة ذهبية صغيرة أسفل الشريط
  ctx.fillStyle = '#d4af37';
  ctx.font = '700 44px Cairo';
  ctx.fillText('★', cx, ribY + ribH + 46);

  // العنوان الرئيسي: إقراء مقرئ
  ctx.fillStyle = '#183645';
  ctx.font = '800 132px Cairo';
  ctx.fillText('إقراء مقرئ', cx, 590);

  // العنوان الفرعي: خاصة بمعلمي ومعلمات خيركم
  ctx.fillStyle = '#33691e';
  ctx.font = '800 72px Cairo';
  ctx.fillText('خاصة بمعلمي ومعلمات خيركم', cx, 770);

  // المدرب
  ctx.fillStyle = '#1d3c4c';
  ctx.font = '800 62px Cairo';
  ctx.fillText('المدرب: أ. طارق محمد مير', cx, 955);

  ctx.fillStyle = '#4a5a63';
  ctx.font = '700 44px Cairo';
  ctx.fillText('المفرد للقراءات العشر المقرئ بالتعليم الالكتروني', cx, 1050);

  // الصندوق الأوسط: القرآن نور يضيء حياتنا + ضمن مبادرة تأهيل المعلمين بجمعية خيركم
  const boxW = 1400, boxH = 290, boxX = cx - boxW / 2, boxY = 1155;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();

  // النصف السفلي الذهبي
  ctx.fillStyle = '#c9a236';
  ctx.beginPath();
  ctx.roundRect(boxX + 4, boxY + 148, boxW - 8, boxH - 152, [0, 0, 12, 12]);
  ctx.fill();

  // إطار الصندوق
  ctx.strokeStyle = '#1d3c4c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.stroke();

  ctx.fillStyle = '#183645';
  ctx.font = '800 76px Cairo';
  ctx.fillText('القرآن نور يضيء حياتنا', cx, boxY + 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 56px Cairo';
  ctx.fillText('ضمن مبادرة تأهيل المعلمين بجمعية خيركم', cx, boxY + 220);

  // التاريخ مع أيقونة التقويم: 29 / 6 / 1448 هـ
  const dateY = 1625;
  const dateText = '29 / 6 / 1448 هـ';
  ctx.font = '800 66px Cairo';
  const dateW = ctx.measureText(dateText).width;
  const iconSize = 68;
  const gap = 26;
  const totalDateW = dateW + gap + iconSize;
  const iconX = cx + totalDateW / 2 - iconSize;
  const iconY = dateY - iconSize / 2 - 4;

  // رسم أيقونة تقويم أنيقة
  ctx.strokeStyle = '#1d3c4c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(iconX, iconY + 8, iconSize, iconSize - 8, 8);
  ctx.stroke();
  ctx.fillStyle = '#1d3c4c';
  ctx.fillRect(iconX, iconY + 8, iconSize, 18);
  ctx.fillRect(iconX + 16, iconY, 7, 14);
  ctx.fillRect(iconX + iconSize - 23, iconY, 7, 14);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.fillRect(iconX + 12 + c * 18, iconY + 36 + r * 14, 9, 8);
    }
  }

  ctx.fillStyle = '#183645';
  ctx.textAlign = 'center';
  ctx.fillText(dateText, cx - (iconSize + gap) / 2, dateY);

  // الأقواس السفلية
  drawCornerArcs(1920, true);

  // الاسم المتغير في الأسفل باللون الأحمر
  const name = cert.full_name || cert.name || '';
  ctx.fillStyle = '#c41212';
  fitFont(ctx, name, 800, 96, 'Cairo', 1480, 46);
  ctx.fillText(name, cx, 2145);

  return cv;
}

function downloadStickerA5PDF(cv, filename) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5',
  });
  pdf.addImage(cv.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 148, 210);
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
