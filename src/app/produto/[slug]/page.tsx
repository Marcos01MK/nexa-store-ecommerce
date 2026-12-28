"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { ProductVisual } from "@/components/ProductVisual";
import { formatBRL } from "@/lib/domain";
import type { Product } from "@/lib/types";

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/products/${params.slug}`);
        const data = (await response.json()) as { product?: Product; error?: string };
        if (!response.ok || !data.product) {
          throw new Error(data.error ?? "Produto não encontrado.");
        }
        setProduct(data.product);
      } catch (caught) {
        setError((caught as Error).message);
      }
    }
    load();
  }, [params.slug]);

  if (error) {
    return (
      <div className="page-shell">
        <div className="empty-state">
          <h1>Produto não encontrado</h1>
          <p>{error}</p>
          <Link className="button button-primary" href="/">
            Voltar ao catálogo
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-shell">
        <p>Carregando produto...</p>
      </div>
    );
  }

  function handleAdd(goToCart: boolean) {
    if (!product) return;
    add(product.id, quantity);
    setAdded(true);
    if (goToCart) {
      router.push("/carrinho");
    }
  }

  return (
    <div className="page-shell">
      <Link href="/">← Voltar ao catálogo</Link>
      <div className="detail-grid">
        <ProductVisual product={product} large />
        <section className="panel detail-panel" aria-labelledby="produto-titulo">
          <p className="eyebrow">{product.category}</p>
          <h1 id="produto-titulo" className="detail-title">
            {product.name}
          </h1>
          <p className="detail-description">{product.description}</p>
          {product.compareAtCents && (
            <div className="compare-price">{formatBRL(product.compareAtCents)}</div>
          )}
          <div className="price detail-price">
            {formatBRL(product.priceCents)}
          </div>
          <p className="installments">
            {formatBRL(Math.round(product.priceCents * 0.95))} no Pix simulado, com 5% de desconto.
          </p>
          <p className={product.stock === 0 ? "stock-out" : product.stock <= 5 ? "stock-low" : "stock-note"}>
            {product.stock === 0
              ? "Produto esgotado."
              : `${product.stock} unidades em estoque.`}
          </p>

          <ul className="spec-list">
            {product.specs.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>

          <div className="detail-actions">
            <div className="quantity-control" aria-label="Quantidade">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <output aria-label="Quantidade selecionada">{quantity}</output>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() =>
                  setQuantity((value) => Math.min(10, product.stock || 1, value + 1))
                }
              >
                +
              </button>
            </div>
            <button
              className="button button-secondary"
              type="button"
              disabled={product.stock === 0}
              onClick={() => handleAdd(false)}
            >
              {added ? "Adicionado" : "Adicionar ao carrinho"}
            </button>
            <button
              className="button button-primary"
              type="button"
              disabled={product.stock === 0}
              onClick={() => handleAdd(true)}
            >
              Comprar agora
            </button>
          </div>
          <div className="alert alert-info">
            Pagamento e entrega simulados. Preço e estoque são confirmados ao fechar o pedido.
          </div>
        </section>
      </div>
    </div>
  );
}
