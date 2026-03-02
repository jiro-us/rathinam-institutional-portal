// Enhanced security utilities
export const sanitizeForHTML = (input: string): string => {
  if (typeof input !== 'string') return String(input);
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

export const sanitizeForLog = (input: string): string => {
  if (typeof input !== 'string') return String(input);
  return input.replace(/[\r\n\t]/g, ' ').replace(/[\x00-\x1F\x7F]/g, '').trim();
};