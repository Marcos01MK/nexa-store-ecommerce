"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { formatBRL } from "@/lib/domain";
import type { Order, OrderStatus } from "@/lib/types";
import { ORDER_STATUS_LABELS } from "@/lib/types";

const flow: OrderStatus[] = [
  "recebido",
  "pagamento_confirmado",
  "separando",
  "enviado",
  "entregue"
];

function OrderContent() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const created = searchParams.get("criado") === "1";
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/orders/${params.code}`);
        const data = (await response.json()) as { order?: Order; error?: string };
        if (!response.ok || !data.order) {
          throw new Error(data.error ?? "Pedido não encontrado.");
        }
        setOrder(data.order);
      } catch (caught) {
        setError((caught as Error).message);
      }
    }
    load();
  }, [params.code]);

  if (error) {
    return (
      <div className="empty-state">
        <h1>Pedido não encontrado</h1>
        <p>{error}</p>
        <Link className="button button-primary" href="/acompanhar">
          Tentar outro código
        </Link>
      </div>
    );
  }

  if (!order) {
    return <p>Carregando pedido...</p>;
  }

  const currentIndex = flow.indexOf(order.status);

  return (
    <>
      <p className="eyebrow">{created ? "Compra / pedido criado" : "Pedidos / acompanhamento"}</p>
      <h1 className="page-title">{order.code}</h1>
      {created && (
        <div className="alert alert-success" role="status">
          Pedido demonstrativo criado com sucesso. Guarde o código <strong>{order.code}</strong>{" "}
          para consultar o status. Nenhuma cobrança real foi feita.
        </div>
      )}
      {order.status === "cancelado" && (
        <div className="alert alert-error">Este pedido demonstrativo foi cancelado e o estoque foi devolvido.</div>
      )}

      <div className="two-column">
        <section className="panel" aria-labelledby="status-titulo">
          <h2 id="status-titulo">Status do pedido</h2>
          <p>
            Situação atual:{" "}
            <span className={`status-pill${order.status === "cancelado" ? " status-cancelado" : ""}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </p>
          {order.status !== "cancelado" && (
            <div className="timeline">
              {flow.map((status, index) => (
                <div className={`timeline-step${index <= currentIndex ? " done" : ""}`} key={status}>
                  <span className="timeline-dot">{index <= currentIndex ? "✓" : index + 1}</span>
                  <div>
                    <strong>{ORDER_STATUS_LABELS[status]}</strong>
                    <p>{index === currentIndex ? "Etapa atual do pedido demonstrativo." : index < currentIndex ? "Etapa concluída." : "Etapa seguinte."}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="stock-note">
            Criado em{" "}
            {new Intl.DateTimeFormat("pt-BR", {
              dateStyle: "long",
              timeStyle: "short"
            }).format(new Date(order.createdAt))}
            .
          </p>
          <p className="stock-note">
            Entrega {order.shippingMethod === "expresso" ? "expressa" : "padrão"} para{" "}
            {order.customer.city}/{order.customer.state}. Pagamento:{" "}
            {order.paymentMethod === "pix" ? "Pix simulado" : "cartão simulado"}.
          </p>
        </section>

        <aside className="panel" aria-label="Itens e total do pedido">
          <h2>Itens</h2>
          <div className="summary-list">
            {order.items.map((item) => (
              <div className="summary-row" key={item.productId}>
                <span>
                  {item.quantity} × {item.name}
                </span>
                <strong>{formatBRL(item.lineTotalCents)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-list">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatBRL(order.pricing.subtotalCents)}</span>
            </div>
            {order.pricing.couponDiscountCents > 0 && (
              <div className="summary-row discount">
                <span>Cupom {order.pricing.couponCode}</span>
                <span>− {formatBRL(order.pricing.couponDiscountCents)}</span>
              </div>
            )}
            {order.pricing.pixDiscountCents > 0 && (
              <div className="summary-row discount">
                <span>Desconto Pix</span>
                <span>− {formatBRL(order.pricing.pixDiscountCents)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Frete</span>
              <span>{order.pricing.shippingCents === 0 ? "Grátis" : formatBRL(order.pricing.shippingCents)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total simulado</span>
              <span>{formatBRL(order.pricing.totalCents)}</span>
            </div>
          </div>
          <Link className="button button-primary" href="/" style={{ width: "100%" }}>
            Voltar ao catálogo
          </Link>
        </aside>
      </div>
    </>
  );
}

export default function OrderPage() {
  return (
    <div className="page-shell">
      <Suspense fallback={<p>Carregando pedido...</p>}>
        <OrderContent />
      </Suspense>
    </div>
  );
}
