/**
 * Format integer sum amount into Uzbek display string: "250 000 so'm"
 */
export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

/**
 * Format timestamp in Asia/Tashkent timezone for Telegram notifications
 */
export function formatTashkentTime(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  try {
    return new Intl.DateTimeFormat('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().replace('T', ' ').slice(0, 16);
  }
}

/**
 * Normalize Uzbek phone numbers to "+998 XX XXX XX XX"
 */
export function normalizeUzPhone(input) {
  const digits = String(input || '').replace(/\D/g, '');
  if (!/^998\d{9}$/.test(digits)) {
    return null;
  }
  const match = digits.match(/^998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  if (!match) return null;
  return `+998 ${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
}

/**
 * Strip HTML/control characters for plain-text & Telegram HTML safety
 */
export function sanitizeText(value, maxLength = 200) {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Escape HTML special characters for Telegram HTML parse_mode
 */
export function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
