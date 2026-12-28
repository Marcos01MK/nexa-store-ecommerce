"use client";

import Link from "next/link";
import { ProductVisual } from "@/components/ProductVisual";
import { useCartProducts } from "@/components/useCartProducts";
import { formatBRL } from "@/lib/domain";

export default function CartPage() {
  const { lines, subtotalCents, loading, error, setQuantity, remove, clear } = useCartProducts();

  return (
    <div className="page-shell">
      <p className="eyebrow">Compra / itens selecionados</p>
      <h1 className="page-title">Carrinho</h1>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p>Carregando carrinho...</p>
      ) : lines.length === 0 ? (
        <div className="empty-state">
          <h2>Seu carrinho está vazio</h2>
          <p>Escolha um produto no catálogo para continuar.</p>
          <Link className="button button-primary" href="/">
            Ver catálogo
          </Link>
        </div>
      ) : (
        <div className="two-column">
          <section className="panel" aria-label="Itens do carrinho">
            {lines.map(({ product, quantity, lineTotalCents }) => (
              <article className="cart-item" key={product.id}>
                <ProductVisual product={product} />
                <div>
                  <h3>
                    <Link href={`/produto/${product.slug}`}>{product.name}</Link>
                  </h3>
                  <p className="stock-note">
                    {formatBRL(product.priceCents)} cada ·{" "}
                    {product.stock === 0
                      ? "esgotado"
                      : `${product.stock} em estoque`}
                  </p>
                  {quantity > product.stock && (
                    <p className="stock-out">
                      Quantidade maior que o estoque. Ajuste antes de finalizar.
                    </p>
                  )}
                  <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap", alignItems: "center" }}>
                    <div className="quantity-control" aria-label={`Quantidade de ${product.name}`}>
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${product.name}`}
                        onClick={() => setQuantity(product.id, quantity - 1)}
                      >
                        −
                      </button>
                      <output>{quantity}</output>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${product.name}`}
                        onClick={() => setQuantity(product.id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button className="button button-danger" type="button" onClick={() => remove(product.id)}>
                      Remover
                    </button>
                  </div>
                </div>
                <strong className="cart-item-price">{formatBRL(lineTotalCents)}</strong>
              </article>
            ))}
            <button className="button button-secondary" type="button" onClick={clear}>
              Esvaziar carrinho
            </button>
          </section>

          <aside className="panel" aria-label="Resumo do carrinho">
            <h2>Resumo</h2>
            <div className="summary-list">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatBRL(subtotalCents)}</strong>
              </div>
              <div className="summary-row">
                <span>Frete e descontos</span>
                <span>Calculados no checkout</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total parcial</span>
                <span>{formatBRL(subtotalCents)}</span>
              </div>
            </div>
            <p className="stock-note">
              Use o cupom <strong>BEMVINDO10</strong> no checkout. Pagando com Pix simulado, há
              mais 5% de desconto.
            </p>
            <Link className="button button-primary" href="/checkout" style={{ width: "100%" }}>
              Ir para o checkout
            </Link>
            <Link className="button button-secondary" href="/" style={{ width: "100%", marginTop: "0.7rem" }}>
              Continuar comprando
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
