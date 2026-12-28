"use client";

import { useCallback, useEffect, useState } from "react";
import { formatBRL } from "@/lib/domain";
import type { Order, OrderStatus, Product } from "@/lib/types";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/types";

interface Summary {
  revenueCents: number;
  ordersCount: number;
  activeOrdersCount: number;
  averageTicketCents: number;
  unitsSold: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalStockUnits: number;
}

export default function AdminPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/summary", { cache: "no-store" });
      const data = (await response.json()) as {
        summary?: Summary;
        orders?: Order[];
        products?: Product[];
        error?: string;
      };
      if (!response.ok || !data.summary) {
        throw new Error(data.error ?? "Não foi possível carregar o painel.");
      }
      setSummary(data.summary);
      setOrders(data.orders ?? []);
      setProducts(data.products ?? []);
      setStockDrafts(
        Object.fromEntries((data.products ?? []).map((product) => [product.id, String(product.stock)]))
      );
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(code: string, status: OrderStatus) {
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${code}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível atualizar o pedido.");
      }
      setMessage(`Pedido ${code} atualizado para “${ORDER_STATUS_LABELS[status]}”.`);
      await load();
    } catch (caught) {
      setError((caught as Error).message);
    }
  }

  async function updateStock(product: Product) {
    setError("");
    setMessage("");
    try {
      const stock = Number(stockDrafts[product.id]);
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível atualizar o estoque.");
      }
      setMessage(`Estoque de ${product.name} atualizado para ${stock} unidade(s).`);
      await load();
    } catch (caught) {
      setError((caught as Error).message);
    }
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">Administração / pedidos e estoque</p>
      <h1 className="page-title">Admin da loja</h1>
      <div className="alert alert-info">
        Painel sem autenticação apenas para demonstração. Em produção, esta área exigiria login,
        controle de permissões, banco de dados e registro de auditoria. Os indicadores abaixo são
        derivados somente dos pedidos demonstrativos em memória.
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}

      {loading || !summary ? (
        <p>Carregando painel...</p>
      ) : (
        <>
          <section className="stats-grid" aria-label="Indicadores demonstrativos">
            <article className="stat-card">
              <span>Receita demonstrativa</span>
              <strong>{formatBRL(summary.revenueCents)}</strong>
              <small>{summary.activeOrdersCount} pedido(s) não cancelado(s)</small>
            </article>
            <article className="stat-card">
              <span>Pedidos</span>
              <strong>{summary.ordersCount}</strong>
              <small>Ticket médio de {formatBRL(summary.averageTicketCents)}</small>
            </article>
            <article className="stat-card">
              <span>Unidades em pedidos</span>
              <strong>{summary.unitsSold}</strong>
              <small>{summary.totalStockUnits} unidades restantes em estoque</small>
            </article>
            <article className="stat-card">
              <span>Atenção ao estoque</span>
              <strong>{summary.lowStockProducts + summary.outOfStockProducts}</strong>
              <small>
                {summary.lowStockProducts} baixo(s), {summary.outOfStockProducts} esgotado(s)
              </small>
            </article>
          </section>

          <div className="admin-grid">
            <section className="panel" aria-labelledby="pedidos-titulo">
              <h2 id="pedidos-titulo">Pedidos</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Itens</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Alterar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.code}>
                        <td>
                          <strong>{order.code}</strong>
                          <br />
                          <span className="stock-note">
                            {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(
                              new Date(order.createdAt)
                            )}
                          </span>
                        </td>
                        <td>
                          {order.items.map((item) => (
                            <div key={item.productId}>
                              {item.quantity} × {item.name}
                            </div>
                          ))}
                        </td>
                        <td>{formatBRL(order.pricing.totalCents)}</td>
                        <td>
                          <span
                            className={`status-pill${order.status === "cancelado" ? " status-cancelado" : ""}`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </td>
                        <td>
                          <label className="sr-only" htmlFor={`status-${order.code}`}>
                            Alterar status de {order.code}
                          </label>
                          <select
                            id={`status-${order.code}`}
                            value={order.status}
                            onChange={(event) =>
                              updateStatus(order.code, event.target.value as OrderStatus)
                            }
                            style={{
                              border: "1px solid #9a9a9a",
                              borderRadius: 0,
                              minHeight: 44,
                              padding: "0.5rem",
                              background: "white"
                            }}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {ORDER_STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="stock-note">
                Cancelar um pedido devolve os itens ao estoque. Reativar confere o estoque antes
                de baixar novamente.
              </p>
            </section>

            <section className="panel" aria-labelledby="estoque-titulo">
              <h2 id="estoque-titulo">Estoque</h2>
              <div className="table-wrap">
                <table style={{ minWidth: 420 }}>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Unidades</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                          <br />
                          <span className="stock-note">{product.category}</span>
                        </td>
                        <td>
                          <label className="sr-only" htmlFor={`estoque-${product.id}`}>
                            Estoque de {product.name}
                          </label>
                          <input
                            id={`estoque-${product.id}`}
                            type="number"
                            min={0}
                            max={9999}
                            value={stockDrafts[product.id] ?? product.stock}
                            onChange={(event) =>
                              setStockDrafts((current) => ({
                                ...current,
                                [product.id]: event.target.value
                              }))
                            }
                            style={{
                              width: 82,
                              border: "1px solid #9a9a9a",
                              borderRadius: 0,
                              minHeight: 44,
                              padding: "0.5rem"
                            }}
                          />
                        </td>
                        <td>
                          <button className="small-button" type="button" onClick={() => updateStock(product)}>
                            Salvar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
