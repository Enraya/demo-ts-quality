import { describe, expect, it } from 'vitest';

import { computeTotal, discountAmount, formatEuros, lineTotal, subtotal } from '../src/index.js';
import type { CartLine } from '../src/index.js';

const cart: CartLine[] = [
  { label: 'Clavier', unitPrice: 4990, quantity: 1 },
  { label: 'Câble USB-C', unitPrice: 999, quantity: 3 },
];

describe('lineTotal', () => {
  it('multiplie le prix unitaire par la quantité', () => {
    expect(lineTotal({ label: 'Câble', unitPrice: 999, quantity: 3 })).toBe(2997);
  });

  it('refuse un prix négatif ou non entier', () => {
    expect(() => lineTotal({ label: 'x', unitPrice: -1, quantity: 1 })).toThrow(RangeError);
    expect(() => lineTotal({ label: 'x', unitPrice: 9.99, quantity: 1 })).toThrow(RangeError);
  });

  it('refuse une quantité nulle ou non entière', () => {
    expect(() => lineTotal({ label: 'x', unitPrice: 100, quantity: 0 })).toThrow(RangeError);
    expect(() => lineTotal({ label: 'x', unitPrice: 100, quantity: 1.5 })).toThrow(RangeError);
  });
});

describe('subtotal', () => {
  it('additionne les lignes', () => {
    expect(subtotal(cart)).toBe(7987);
  });

  it('vaut 0 pour un panier vide', () => {
    expect(subtotal([])).toBe(0);
  });
});

describe('discountAmount', () => {
  it('vaut 0 sans remise', () => {
    expect(discountAmount(10000)).toBe(0);
  });

  it('applique un pourcentage arrondi au centime', () => {
    expect(discountAmount(7987, { kind: 'percent', value: 10 })).toBe(799);
  });

  it('refuse un pourcentage hors de 0 à 100', () => {
    expect(() => discountAmount(100, { kind: 'percent', value: 120 })).toThrow(RangeError);
    expect(() => discountAmount(100, { kind: 'percent', value: -5 })).toThrow(RangeError);
  });

  it('plafonne une remise fixe au montant du panier', () => {
    expect(discountAmount(1000, { kind: 'fixed', amount: 500 })).toBe(500);
    expect(discountAmount(1000, { kind: 'fixed', amount: 5000 })).toBe(1000);
  });

  it('refuse une remise fixe négative', () => {
    expect(() => discountAmount(1000, { kind: 'fixed', amount: -1 })).toThrow(RangeError);
  });
});

describe('computeTotal', () => {
  it('calcule HT, remise, TVA et TTC', () => {
    expect(computeTotal(cart, { kind: 'percent', value: 10 })).toEqual({
      subtotal: 7987,
      discount: 799,
      vat: 1438,
      total: 8626,
    });
  });

  it('accepte un autre taux de TVA', () => {
    expect(computeTotal(cart, undefined, 0.055).vat).toBe(439);
  });

  it('ne facture aucune TVA avec un taux nul', () => {
    expect(computeTotal(cart, undefined, 0)).toMatchObject({ vat: 0, total: 7987 });
  });
});

describe('formatEuros', () => {
  it('formate des centimes en euros à la française', () => {
    // Intl utilise des espaces insécables : on les normalise pour la comparaison
    expect(formatEuros(123456).replace(/\s/g, ' ')).toBe('1 234,56 €');
  });
});
