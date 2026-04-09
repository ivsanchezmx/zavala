import { describe, it, expect } from 'vitest';
import { validateEmail, isNonEmptyString, validateContactForm } from '../../js/lib/validation.js';

describe('validateEmail', () => {
  it.each([
    'edgar@uatx.mx',
    'dr.edgarhz@gmail.com',
    'user+tag@example.co.uk',
    'first.last@subdomain.example.com'
  ])('acepta email válido: %s', (email) => {
    expect(validateEmail(email)).toBe(true);
  });

  it.each([
    '',
    'plainaddress',
    '@no-local.com',
    'no-at-sign.com',
    'spaces in@email.com',
    'no@dot',
    null,
    undefined,
    123,
    {}
  ])('rechaza entrada inválida: %s', (input) => {
    expect(validateEmail(input)).toBe(false);
  });

  it('normaliza mayúsculas y espacios', () => {
    expect(validateEmail('  Edgar@UATX.MX  ')).toBe(true);
  });
});

describe('isNonEmptyString', () => {
  it('acepta strings no vacíos', () => {
    expect(isNonEmptyString('hola')).toBe(true);
    expect(isNonEmptyString('  texto  ')).toBe(true);
  });

  it('rechaza vacíos, espacios puros y no-strings', () => {
    expect(isNonEmptyString('')).toBe(false);
    expect(isNonEmptyString('   ')).toBe(false);
    expect(isNonEmptyString(null)).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
    expect(isNonEmptyString(0)).toBe(false);
    expect(isNonEmptyString([])).toBe(false);
  });
});

describe('validateContactForm', () => {
  it('valida formulario completo correcto', () => {
    const result = validateContactForm({
      name: 'Edgar',
      email: 'edgar@uatx.mx',
      message: 'Hola, me interesa colaborar.'
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('reporta todos los errores presentes', () => {
    const result = validateContactForm({
      name: '',
      email: 'no-valido',
      message: ''
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveProperty('name');
    expect(result.errors).toHaveProperty('email');
    expect(result.errors).toHaveProperty('message');
  });

  it('email inválido por sí solo invalida', () => {
    const result = validateContactForm({
      name: 'Edgar',
      email: 'malo',
      message: 'mensaje'
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual({ email: 'Email inválido' });
  });
});
