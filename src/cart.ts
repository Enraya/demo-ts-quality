/**
 * Calcul d'un panier. Tous les montants sont en centimes (entiers)
 * pour éviter les erreurs d'arrondi des nombres flottants (0.1 + 0.2 !== 0.3).
 */

export interface CartLine {
  readonly label: string;
  /** Prix unitaire HT en centimes */
  readonly unitPrice: number;
  readonly quantity: number;
}

export type Discount =
  | { readonly kind: 'percent'; readonly value: number }
  | { readonly kind: 'fixed'; readonly amount: number };

export interface CartTotal {
  readonly subtotal: number;
  readonly discount: number;
  readonly vat: number;
  readonly total: number;
}

/** TVA française au taux normal */
export const DEFAULT_VAT_RATE = 0.2;

export function lineTotal(line: CartLine): number {
  if (!Number.isInteger(line.unitPrice) || line.unitPrice < 0) {
    throw new RangeError(`Prix invalide pour "${line.label}" : ${String(line.unitPrice)}`);
  }
  if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
    throw new RangeError(`Quantité invalide pour "${line.label}" : ${String(line.quantity)}`);
  }
  return line.unitPrice * line.quantity;
}

export function subtotal(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

/** Montant de la remise, jamais supérieur au sous-total */
export function discountAmount(amount: number, discount?: Discount): number {
  if (discount === undefined) {
    return 0;
  }
  switch (discount.kind) {
    case 'percent': {
      if (discount.value < 0 || discount.value > 100) {
        throw new RangeError(`Pourcentage invalide : ${String(discount.value)}`);
      }
      return Math.round((amount * discount.value) / 100);
    }
    case 'fixed': {
      if (discount.amount < 0) {
        throw new RangeError(`Remise invalide : ${String(discount.amount)}`);
      }
      return Math.min(discount.amount, amount);
    }
  }
}

export function computeTotal(
  lines: readonly CartLine[],
  discount?: Discount,
  vatRate: number = DEFAULT_VAT_RATE,
): CartTotal {
  const sub = subtotal(lines);
  const disc = discountAmount(sub, discount);
  const taxable = sub - disc;
  const vat = Math.round(taxable * vatRate);
  return { subtotal: sub, discount: disc, vat, total: taxable + vat };
}

/** Formate des centimes en euros, ex. 123456 → "1 234,56 €" */
export function formatEuros(cents: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}
