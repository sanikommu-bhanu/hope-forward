import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const CURRENCY_META = {
  INR: { symbol: 'Rs. ', rate: 1, locale: 'en-IN' },
  USD: { symbol: '$', rate: 83, locale: 'en-US' },
  EUR: { symbol: 'EUR ', rate: 90, locale: 'de-DE' },
  GBP: { symbol: 'GBP ', rate: 105, locale: 'en-GB' },
};

const LANGUAGE_LOCALES = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Tamil: 'ta-IN',
  Telugu: 'te-IN',
  Bengali: 'bn-IN',
};

function getStoredSettings() {
  if (typeof window === 'undefined') return { currency: 'INR', language: 'English' };
  try {
    const raw = localStorage.getItem('hopeforward-store');
    if (!raw) return { currency: 'INR', language: 'English' };
    const data = JSON.parse(raw);
    const settings = data?.state?.settings || {};
    return { currency: settings.currency || 'INR', language: settings.language || 'English' };
  } catch {
    return { currency: 'INR', language: 'English' };
  }
}

function getCurrencyMeta(code) {
  return CURRENCY_META[code] || CURRENCY_META.INR;
}

function getLocale(language) {
  return LANGUAGE_LOCALES[language] || 'en-IN';
}

export function formatCurrency(amount) {
  const { currency } = getStoredSettings();
  const meta = getCurrencyMeta(currency);
  if (!amount) return `${meta.symbol}0`;

  if (currency === 'INR') {
    if (amount >= 10000000) return `${meta.symbol}${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `${meta.symbol}${(amount / 100000).toFixed(2)}L`;
    return `${meta.symbol}${amount.toLocaleString('en-IN')}`;
  }

  const converted = amount / meta.rate;
  return `${meta.symbol}${converted.toLocaleString(meta.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(iso) {
  if (!iso) return '';
  const { language } = getStoredSettings();
  const locale = getLocale(language);
  return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getProgressPercent(raised, goal) {
  if (!goal) return 0;
  return Math.min(100, Math.round((raised / goal) * 100));
}

export function generateReceiptId() {
  return `HF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function calculateTaxBenefit(amount) {
  // 80G: 50% of donation is deductible
  return Math.round(amount * 0.5);
}

export function maskEmail(email) {
  if (!email) return '';
  const [user, domain] = email.split('@');
  return `${user.slice(0, 2)}***@${domain}`;
}

export function getInitials(name) {
  if (!name) return 'U';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function downloadReceiptFile({
  amount,
  program,
  receipt,
  donorName,
  donorEmail,
  date,
  ngo,
  method,
}) {
  if (typeof window === 'undefined') return;
  const dateStr = formatDate(date || new Date().toISOString());
  const taxBenefit = Math.round((amount || 0) * 0.5);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Donation Receipt - ${receipt || 'HopeForward'}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#f0fdf4;padding:24px;color:#1f2937}
.receipt{max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)}
.header{background:linear-gradient(135deg,#0d4a2e,#16a34a);padding:28px 24px;text-align:center;color:#fff}
.header h1{font-size:22px;font-weight:800;margin-bottom:4px}
.header p{font-size:13px;opacity:.75}
.badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 14px;border-radius:99px;font-size:11px;font-weight:700;margin-top:10px;letter-spacing:1px}
.body{padding:24px}
.amount-box{background:linear-gradient(135deg,#f59e0b,#f97316);border-radius:12px;padding:20px;text-align:center;margin-bottom:20px;color:#fff}
.amount-box .label{font-size:12px;opacity:.8;text-transform:uppercase;letter-spacing:1px}
.amount-box .value{font-size:32px;font-weight:800;margin-top:4px}
.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f3f4f6;font-size:14px}
.row:last-child{border-bottom:none}
.row .key{color:#6b7280}
.row .val{font-weight:600;color:#111827;text-align:right;max-width:55%}
.row .val.green{color:#16a34a}
.tax-box{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:14px 16px;margin-top:16px;display:flex;align-items:center;gap:10px}
.tax-box .icon{font-size:20px}
.tax-box .text{font-size:13px;color:#166534;line-height:1.5}
.tax-box .text strong{font-weight:700}
.footer{text-align:center;padding:20px 24px;border-top:1px solid #f3f4f6;font-size:11px;color:#9ca3af}
.footer p{margin-top:4px}
.print-btn{display:block;margin:16px auto 0;background:#16a34a;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer}
@media print{.print-btn{display:none} body{background:#fff;padding:0} .receipt{box-shadow:none}}
</style>
</head>
<body>
<div class="receipt">
<div class="header">
<h1>❤️ HopeForward</h1>
<p>Donation Receipt</p>
<div class="badge">✓ CONFIRMED</div>
</div>
<div class="body">
<div class="amount-box">
<div class="label">Amount Donated</div>
<div class="value">₹${(amount || 0).toLocaleString('en-IN')}</div>
</div>
<div class="row"><span class="key">Receipt No.</span><span class="val">${receipt || 'N/A'}</span></div>
<div class="row"><span class="key">Date</span><span class="val">${dateStr}</span></div>
<div class="row"><span class="key">Donor Name</span><span class="val">${donorName || 'Anonymous'}</span></div>
<div class="row"><span class="key">Email</span><span class="val">${donorEmail || 'N/A'}</span></div>
<div class="row"><span class="key">Program</span><span class="val">${program || 'N/A'}</span></div>
<div class="row"><span class="key">NGO</span><span class="val">${ngo || 'N/A'}</span></div>
<div class="row"><span class="key">Payment Method</span><span class="val">${method || 'N/A'}</span></div>
<div class="row"><span class="key">Tax Deduction (80G)</span><span class="val green">₹${taxBenefit.toLocaleString('en-IN')} deductible</span></div>
<div class="tax-box">
<span class="icon">📋</span>
<span class="text">This receipt is eligible for <strong>50% tax deduction</strong> under Section 80G of the Income Tax Act, 1961. Keep this for your IT filing.</span>
</div>
</div>
<div class="footer">
<p><strong>HopeForward</strong> · FCRA Registered · 80G Certified · ISO 27001</p>
<p>support@hopeforward.app · www.hopeforward.app</p>
<p style="margin-top:8px">Thank you for making a difference ❤️</p>
</div>
<button class="print-btn" onclick="window.print()">🖨️ Print Receipt</button>
</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `HopeForward-Receipt-${receipt || 'donation'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportUserData(user, donationHistory, settings, savedCards) {
  if (typeof window === 'undefined') return;
  const data = {
    exportDate: new Date().toISOString(),
    platform: 'HopeForward',
    profile: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || '',
      joinedAt: user?.joinedAt || '',
    },
    donations: donationHistory.map(d => ({
      id: d.id,
      amount: d.amount,
      program: d.programTitle,
      ngo: d.ngo,
      receipt: d.receipt,
      method: d.method,
      date: d.date,
    })),
    totalDonated: donationHistory.reduce((s, d) => s + (d.amount || 0), 0),
    totalTransactions: donationHistory.length,
    settings,
    savedPaymentMethods: savedCards.map(c => ({ type: c.type, label: c.label })),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hopeforward-data-export-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

