export function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeEmail(value) {
  return sanitizeText(value, 254).toLowerCase();
}

export function sanitizePhone(value) {
  return sanitizeText(value, 30).replace(/[^\d+\s()-]/g, '');
}

export function sanitizeStringArray(arr, maxItems = 25, maxLen = 180) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => sanitizeText(String(item), maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function toSlug(text) {
  return sanitizeText(text, 120)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateBookingCode() {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `COL-${year}-${suffix}`;
}
