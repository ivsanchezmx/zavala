/**
 * Validaciones puras (sin DOM) — testeable y reutilizable.
 * Importable como ES module desde tests y desde main.js.
 */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (typeof email !== 'string') return false;
  return EMAIL_REGEX.test(email.toLowerCase().trim());
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validateContactForm({ name, email, message }) {
  const errors = {};
  if (!isNonEmptyString(name)) errors.name = 'Nombre requerido';
  if (!validateEmail(email)) errors.email = 'Email inválido';
  if (!isNonEmptyString(message)) errors.message = 'Mensaje requerido';
  return { valid: Object.keys(errors).length === 0, errors };
}
