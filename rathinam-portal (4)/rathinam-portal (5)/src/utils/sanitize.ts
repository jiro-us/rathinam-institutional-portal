// Utility functions to sanitize user inputs and prevent security vulnerabilities

/**
 * Sanitize string for logging to prevent log injection attacks
 * Removes newlines, carriage returns, and other control characters
 */
export const sanitizeForLog = (input: string): string => {
  if (typeof input !== 'string') return String(input);
  
  return input
    .replace(/[\r\n\t]/g, ' ')  // Replace newlines and tabs with spaces
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .trim();
};

/**
 * Sanitize string for HTML output to prevent XSS attacks
 * Encodes HTML special characters
 */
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

/**
 * Sanitize URL parameters to prevent injection
 */
export const sanitizeForURL = (input: string): string => {
  if (typeof input !== 'string') return String(input);
  
  return encodeURIComponent(input);
};