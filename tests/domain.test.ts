import { describe, expect, it } from "vitest";
import { calculatePricing, DomainError } from "@/lib/domain";

describe("calculatePricing", () => {
  it("aplica cupom, desconto Pix e frete grátis na ordem correta", () => {
    const pricing = calculatePricing({
      subtotalCents: 40000,
      couponCode: "bemvindo10",
      paymentMethod: "pix",
      shippingMethod: "padrao"
    });

    expect(pricing).toEqual({
      subtotalCents: 40000,
      couponCode: "BEMVINDO10",
      couponDiscountCents: 4000,
      pixDiscountCents: 1800,
      shippingCents: 0,
      totalCents: 34200
    });
  });

  it("cobra frete padrão abaixo do limite e não aplica Pix no cartão", () => {
    const pricing = calculatePricing({
      subtotalCents: 10000,
      paymentMethod: "cartao",
      shippingMethod: "padrao"
    });

    expect(pricing.pixDiscountCents).toBe(0);
    expect(pricing.shippingCents).toBe(1990);
    expect(pricing.totalCents).toBe(11990);
  });

  it("reduz o frete expresso em pedidos a partir do limite", () => {
    const pricing = calculatePricing({
      subtotalCents: 29900,
      paymentMethod: "cartao",
      shippingMethod: "expresso"
    });

    expect(pricing.shippingCents).toBe(1490);
    expect(pricing.totalCents).toBe(31390);
  });

  it("rejeita cupom inválido", () => {
    expect(() =>
      calculatePricing({
        subtotalCents: 10000,
        couponCode: "NAOEXISTE",
        paymentMethod: "pix",
        shippingMethod: "padrao"
      })
    ).toThrowError(DomainError);
  });
});
