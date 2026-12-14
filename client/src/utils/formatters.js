export const CATEGORIES = [
  'Barchasi',
  'Futbolka',
  'Polo',
  "Ko'ylak",
  'Shortik',
  'Xudi',
  'Sviter',
  'Jemfer',
  'Dvoyka',
  'Shim',
  'Jinsi',
  'Vetrovka',
  'Kurtka',
  'Palto',
  'Jiletka',
];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/**
 * Format integer sum amount into localized display string: "250 000 so'm"
 */
export function formatPrice(amount, currency = "so'm") {
  const num = Number(amount) || 0;
  return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${currency}`;
}

/**
 * Auto-format Uzbek phone number input into "+998 XX XXX XX XX"
 */
export function formatUzPhoneInput(rawValue) {
  let digits = String(rawValue || '').replace(/\D/g, '');

  // Ensure it starts with 998 when user starts typing local digits
  if (digits.length === 0) {
    return '+998 ';
  }

  if (!digits.startsWith('998')) {
    if (digits.startsWith('9') && digits.length <= 2) {
      // Allow backspace around +998
      digits = '998';
    } else {
      digits = '998' + digits.replace(/^998/, '');
    }
  }

  digits = digits.slice(0, 12);
  const local = digits.slice(3);

  let formatted = '+998';
  if (local.length > 0) formatted += ' ' + local.slice(0, 2);
  if (local.length > 2) formatted += ' ' + local.slice(2, 5);
  if (local.length > 5) formatted += ' ' + local.slice(5, 7);
  if (local.length > 7) formatted += ' ' + local.slice(7, 9);

  return formatted;
}

/**
 * Validate strictly "+998 XX XXX XX XX" (12 digits starting with 998)
 */
export function isValidUzPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return /^998\d{9}$/.test(digits);
}
