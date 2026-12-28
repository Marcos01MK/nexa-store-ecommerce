"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useCartProducts } from "@/components/useCartProducts";
import { calculatePricing, formatBRL } from "@/lib/domain";
import type {
  Customer,
  Order,
  PaymentMethod,
  ShippingMethod
} from "@/lib/types";

const initialCustomer: Customer = {
  name: "",
  email: "",
  phone: "",
  cep: "",
  address: "",
  city: "",
  state: ""
};

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotalCents, loading, clear } = useCartProducts();
  const [customer, setCustomer] = useState<Customer>(initialCustomer);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("padrao");
  const [card, setCard] = useState({ number: "", holder: "", expiry: "", cvv: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const pricing = useMemo(() => {
    try {
      return calculatePricing({
        subtotalCents,
        couponCode: appliedCoupon,
        paymentMethod,
        shippingMethod
      });
    } catch {
      return calculatePricing({ subtotalCents, paymentMethod, shippingMethod });
    }
  }, [subtotalCents, appliedCoupon, paymentMethod, shippingMethod]);

  function updateCustomer(field: keyof Customer, value: string) {
    setCustomer((current) => ({ ...current, [field]: value }));
  }

  function applyCoupon() {
    const normalized = couponCode.trim().toUpperCase();
    if (!normalized) {
      setAppliedCoupon("");
      setCouponMessage("Nenhum cupom aplicado.");
      return;
    }
    try {
      calculatePricing({
        subtotalCents,
        couponCode: normalized,
        paymentMethod,
        shippingMethod
      });
      setAppliedCoupon(normalized);
      setCouponMessage(`Cupom ${normalized} aplicado na prévia. O servidor confirmará no pedido.`);
    } catch (caught) {
      setAppliedCoupon("");
      setCouponMessage((caught as Error).message);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: lines.map((line) => ({
            productId: line.product.id,
            quantity: line.quantity
          })),
          couponCode: appliedCoupon || couponCode,
          paymentMethod,
          shippingMethod,
          card: paymentMethod === "cartao" ? card : undefined
        })
      });
      const data = (await response.json()) as { order?: Order; error?: string };
      if (!response.ok || !data.order) {
        throw new Error(data.error ?? "Não foi possível criar o pedido.");
      }
      clear();
      router.push(`/pedido/${data.order.code}?criado=1`);
    } catch (caught) {
      setError((caught as Error).message);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <p>Carregando checkout...</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="page-shell">
        <div className="empty-state">
          <h1>Carrinho vazio</h1>
          <p>Adicione produtos antes de finalizar a compra simulada.</p>
          <Link className="button button-primary" href="/">
            Voltar ao catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">Compra / dados, entrega e pagamento</p>
      <h1 className="page-title">Checkout</h1>
      <div className="alert alert-info">
        Não use dados reais de cartão. Este checkout é demonstrativo, não processa pagamento e
        não armazena número de cartão.
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="two-column">
        <div>
          <section className="panel form-section" aria-labelledby="dados-titulo">
            <h2 id="dados-titulo">1. Seus dados e entrega</h2>
            <div className="form-grid">
              <div className="field field-wide">
                <label htmlFor="nome">Nome completo</label>
                <input
                  id="nome"
                  autoComplete="name"
                  required
                  minLength={3}
                  value={customer.name}
                  onChange={(event) => updateCustomer("name", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={customer.email}
                  onChange={(event) => updateCustomer("email", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="telefone">Telefone</label>
                <input
                  id="telefone"
                  type="tel"
                  autoComplete="tel"
                  required
                  minLength={8}
                  placeholder="(61) 99999-9999"
                  value={customer.phone}
                  onChange={(event) => updateCustomer("phone", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cep">CEP</label>
                <input
                  id="cep"
                  autoComplete="postal-code"
                  required
                  pattern="\d{5}-?\d{3}"
                  placeholder="70000-000"
                  value={customer.cep}
                  onChange={(event) => updateCustomer("cep", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cidade">Cidade</label>
                <input
                  id="cidade"
                  autoComplete="address-level2"
                  required
                  value={customer.city}
                  onChange={(event) => updateCustomer("city", event.target.value)}
                />
              </div>
              <div className="field field-wide">
                <label htmlFor="endereco">Endereço e número</label>
                <input
                  id="endereco"
                  autoComplete="street-address"
                  required
                  minLength={5}
                  value={customer.address}
                  onChange={(event) => updateCustomer("address", event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="uf">UF</label>
                <input
                  id="uf"
                  autoComplete="address-level1"
                  required
                  maxLength={2}
                  placeholder="DF"
                  value={customer.state}
                  onChange={(event) => updateCustomer("state", event.target.value.toUpperCase())}
                />
              </div>
            </div>
          </section>

          <section className="panel form-section" aria-labelledby="entrega-titulo">
            <h2 id="entrega-titulo">2. Entrega</h2>
            <div className="radio-grid">
              <label className="radio-card">
                <input
                  type="radio"
                  name="entrega"
                  checked={shippingMethod === "padrao"}
                  onChange={() => setShippingMethod("padrao")}
                />
                <span>
                  <strong>Padrão</strong>
                  <small>Prazo demonstrativo de 3 a 6 dias úteis. Grátis a partir de R$ 299 após cupom.</small>
                </span>
              </label>
              <label className="radio-card">
                <input
                  type="radio"
                  name="entrega"
                  checked={shippingMethod === "expresso"}
                  onChange={() => setShippingMethod("expresso")}
                />
                <span>
                  <strong>Expresso</strong>
                  <small>Prazo demonstrativo de 1 a 2 dias úteis, com frete reduzido em pedidos maiores.</small>
                </span>
              </label>
            </div>
          </section>

          <section className="panel form-section" aria-labelledby="pagamento-titulo">
            <h2 id="pagamento-titulo">3. Pagamento simulado</h2>
            <div className="radio-grid">
              <label className="radio-card">
                <input
                  type="radio"
                  name="pagamento"
                  checked={paymentMethod === "pix"}
                  onChange={() => setPaymentMethod("pix")}
                />
                <span>
                  <strong>Pix simulado</strong>
                  <small>5% de desconto e confirmação imediata no fluxo demonstrativo.</small>
                </span>
              </label>
              <label className="radio-card">
                <input
                  type="radio"
                  name="pagamento"
                  checked={paymentMethod === "cartao"}
                  onChange={() => setPaymentMethod("cartao")}
                />
                <span>
                  <strong>Cartão simulado</strong>
                  <small>Validação de formato apenas. Nunca informe um cartão real.</small>
                </span>
              </label>
            </div>

            {paymentMethod === "pix" ? (
              <div className="alert alert-success">
                Ao confirmar, o pedido demonstrativo nasce como “Pagamento confirmado”.
              </div>
            ) : (
              <div className="form-grid" style={{ marginTop: "1rem" }}>
                <div className="field field-wide">
                  <label htmlFor="cartao-numero">Número do cartão simulado</label>
                  <input
                    id="cartao-numero"
                    inputMode="numeric"
                    autoComplete="off"
                    required
                    placeholder="4242 4242 4242 4242"
                    value={card.number}
                    onChange={(event) => setCard({ ...card, number: event.target.value })}
                  />
                </div>
                <div className="field field-wide">
                  <label htmlFor="cartao-nome">Nome impresso</label>
                  <input
                    id="cartao-nome"
                    autoComplete="off"
                    required
                    value={card.holder}
                    onChange={(event) => setCard({ ...card, holder: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cartao-validade">Validade MM/AA</label>
                  <input
                    id="cartao-validade"
                    autoComplete="off"
                    required
                    pattern="(0[1-9]|1[0-2])/\d{2}"
                    placeholder="12/30"
                    value={card.expiry}
                    onChange={(event) => setCard({ ...card, expiry: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cartao-cvv">CVV simulado</label>
                  <input
                    id="cartao-cvv"
                    inputMode="numeric"
                    autoComplete="off"
                    required
                    pattern="\d{3,4}"
                    placeholder="123"
                    value={card.cvv}
                    onChange={(event) => setCard({ ...card, cvv: event.target.value })}
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="panel" aria-label="Resumo do pedido">
          <h2>Resumo do pedido</h2>
          <div className="summary-list">
            {lines.map((line) => (
              <div className="summary-row" key={line.product.id}>
                <span>
                  {line.quantity} × {line.product.name}
                </span>
                <strong>{formatBRL(line.lineTotalCents)}</strong>
              </div>
            ))}
          </div>

          <div className="field">
            <label htmlFor="cupom">Cupom demonstrativo</label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                id="cupom"
                placeholder="BEMVINDO10"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
              />
              <button className="button button-secondary" type="button" onClick={applyCoupon}>
                Aplicar
              </button>
            </div>
            {couponMessage && <p className="stock-note">{couponMessage}</p>}
          </div>

          <div className="summary-list">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatBRL(pricing.subtotalCents)}</span>
            </div>
            {pricing.couponDiscountCents > 0 && (
              <div className="summary-row discount">
                <span>Cupom {pricing.couponCode}</span>
                <span>− {formatBRL(pricing.couponDiscountCents)}</span>
              </div>
            )}
            {pricing.pixDiscountCents > 0 && (
              <div className="summary-row discount">
                <span>Desconto Pix (5%)</span>
                <span>− {formatBRL(pricing.pixDiscountCents)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Frete {shippingMethod === "expresso" ? "expresso" : "padrão"}</span>
              <span>{pricing.shippingCents === 0 ? "Grátis" : formatBRL(pricing.shippingCents)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>{formatBRL(pricing.totalCents)}</span>
            </div>
          </div>
          <p className="stock-note">
            Prévia calculada no navegador. Ao enviar, a API em Node.js recalcula tudo a partir
            dos preços e do estoque do servidor.
          </p>
          <button className="button button-primary" type="submit" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Criando pedido..." : "Confirmar pedido simulado"}
          </button>
          <Link className="button button-secondary" href="/carrinho" style={{ width: "100%", marginTop: "0.7rem" }}>
            Voltar ao carrinho
          </Link>
        </aside>
      </form>
    </div>
  );
}
