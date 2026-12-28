import { beforeEach, describe, expect, it } from "vitest";
import { DomainError } from "@/lib/domain";
import {
  createOrder,
  getOrder,
  listProducts,
  resetDemoStore,
  updateOrderStatus,
  updateProductStock
} from "@/lib/store";
import type { CreateOrderInput } from "@/lib/types";

const customer = {
  name: "Marcos Teste",
  email: "marcos@exemplo.com",
  phone: "(61) 99999-9999",
  cep: "70000-000",
  address: "Rua Demonstrativa, 100",
  city: "Brasília",
  state: "DF"
};

function orderInput(overrides: Partial<CreateOrderInput> = {}): CreateOrderInput {
  return {
    customer,
    items: [{ productId: "prod-mouse-vetor", quantity: 2 }],
    couponCode: "BEMVINDO10",
    paymentMethod: "pix",
    shippingMethod: "padrao",
    ...overrides
  };
}

describe("loja demonstrativa em memória", () => {
  beforeEach(() => {
    resetDemoStore();
  });

  it("cria pedido recalculando preços no servidor e baixando estoque", () => {
    const before = listProducts().find((product) => product.id === "prod-mouse-vetor");
    const order = createOrder(orderInput());
    const after = listProducts().find((product) => product.id === "prod-mouse-vetor");

    expect(order.code).toBe("NEXA-1003");
    expect(order.status).toBe("pagamento_confirmado");
    expect(order.pricing.subtotalCents).toBe(57980);
    expect(order.pricing.couponDiscountCents).toBe(5798);
    expect(order.pricing.pixDiscountCents).toBe(2609);
    expect(order.pricing.shippingCents).toBe(0);
    expect(order.pricing.totalCents).toBe(49573);
    expect(after?.stock).toBe((before?.stock ?? 0) - 2);
    expect(getOrder("nexa-1003")).toEqual(order);
  });

  it("rejeita estoque insuficiente sem baixar estoque nem criar pedido", () => {
    const before = listProducts().find((product) => product.id === "prod-ssd-impulso");

    expect(() =>
      createOrder(
        orderInput({
          items: [{ productId: "prod-ssd-impulso", quantity: 5 }],
          couponCode: undefined
        })
      )
    ).toThrowError(DomainError);

    const after = listProducts().find((product) => product.id === "prod-ssd-impulso");
    expect(after?.stock).toBe(before?.stock);
    expect(() => getOrder("NEXA-1003")).toThrowError(DomainError);
  });

  it("rejeita produto esgotado e quantidade inválida", () => {
    expect(() =>
      createOrder(orderInput({ items: [{ productId: "prod-mousepad-campo", quantity: 1 }] }))
    ).toThrowError("está esgotado");

    expect(() =>
      createOrder(orderInput({ items: [{ productId: "prod-mouse-vetor", quantity: 0 }] }))
    ).toThrowError("quantidade");
  });

  it("devolve estoque ao cancelar e baixa novamente ao reativar", () => {
    const order = createOrder(orderInput());
    const afterCreate = listProducts().find((product) => product.id === "prod-mouse-vetor")?.stock;

    updateOrderStatus(order.code, "cancelado");
    const afterCancel = listProducts().find((product) => product.id === "prod-mouse-vetor")?.stock;
    expect(afterCancel).toBe((afterCreate ?? 0) + 2);

    updateOrderStatus(order.code, "recebido");
    const afterReactivate = listProducts().find(
      (product) => product.id === "prod-mouse-vetor"
    )?.stock;
    expect(afterReactivate).toBe(afterCreate);
  });

  it("atualiza estoque pelo admin e valida valores negativos", () => {
    const product = updateProductStock("prod-mousepad-campo", 7);
    expect(product.stock).toBe(7);
    expect(product.badge).toBeNull();
    expect(() => updateProductStock("prod-mousepad-campo", -1)).toThrowError(DomainError);
  });

  it("filtra e ordena o catálogo", () => {
    const keyboards = listProducts({ category: "Teclados" });
    expect(keyboards).toHaveLength(1);
    expect(keyboards[0].slug).toBe("teclado-mecanico-aurora-75");

    const cheapest = listProducts({ sort: "menor-preco" });
    expect(cheapest[0].priceCents).toBeLessThanOrEqual(cheapest[1].priceCents);
  });
});
