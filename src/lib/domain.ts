import type { PaymentMethod, Pricing, ShippingMethod } from "./types";

export class DomainError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "VALIDACAO") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const COUPONS: Record<string, { percent: number; description: string }> = {
  BEMVINDO10: { percent: 10, description: "10% de desconto no subtotal" },
  NEXA15: { percent: 15, description: "15% de desconto no subtotal" }
};

export const FREE_SHIPPING_THRESHOLD_CENTS = 29900;
export const STANDARD_SHIPPING_CENTS = 1990;
export const EXPRESS_SHIPPING_CENTS = 3490;
export const EXPRESS_DISCOUNTED_SHIPPING_CENTS = 1490;
export const PIX_DISCOUNT_PERCENT = 5;

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(cents / 100);
}

export function normalizeCoupon(code?: string | null): string | null {
  const normalized = code?.trim().toUpperCase();
  return normalized ? normalized : null;
}

export function calculatePricing(input: {
  subtotalCents: number;
  couponCode?: string | null;
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
}): Pricing {
  if (!Number.isInteger(input.subtotalCents) || input.subtotalCents < 0) {
    throw new DomainError("Subtotal inválido.");
  }

  const couponCode = normalizeCoupon(input.couponCode);
  let couponDiscountCents = 0;

  if (couponCode) {
    const coupon = COUPONS[couponCode];
    if (!coupon) {
      throw new DomainError("Cupom inválido ou expirado.", 400, "CUPOM_INVALIDO");
    }
    couponDiscountCents = Math.round((input.subtotalCents * coupon.percent) / 100);
  }

  const discountedSubtotal = input.subtotalCents - couponDiscountCents;
  const pixDiscountCents =
    input.paymentMethod === "pix"
      ? Math.round((discountedSubtotal * PIX_DISCOUNT_PERCENT) / 100)
      : 0;

  const qualifiesForFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shippingCents =
    input.shippingMethod === "expresso"
      ? qualifiesForFreeShipping
        ? EXPRESS_DISCOUNTED_SHIPPING_CENTS
        : EXPRESS_SHIPPING_CENTS
      : qualifiesForFreeShipping
        ? 0
        : STANDARD_SHIPPING_CENTS;

  return {
    subtotalCents: input.subtotalCents,
    couponCode,
    couponDiscountCents,
    pixDiscountCents,
    shippingCents,
    totalCents: discountedSubtotal - pixDiscountCents + shippingCents
  };
}

export function validateQuantity(quantity: unknown): number {
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw new DomainError("A quantidade de cada item deve ser um número inteiro entre 1 e 10.");
  }
  return quantity;
}
