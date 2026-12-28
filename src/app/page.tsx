"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { ProductVisual } from "@/components/ProductVisual";
import { formatBRL } from "@/lib/domain";
import type { Product } from "@/lib/types";

export default function HomePage() {
  const { add } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [sort, setSort] = useState("relevancia");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category !== "Todas") params.set("categoria", category);
      params.set("ordenar", sort);
      try {
        const response = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal
        });
        const data = (await response.json()) as {
          products?: Product[];
          categories?: string[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? "Não foi possível carregar o catálogo.");
        }
        setProducts(data.products ?? []);
        setCategories(data.categories ?? []);
      } catch (caught) {
        if ((caught as Error).name !== "AbortError") {
          setError((caught as Error).message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 220);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, category, sort]);

  const availableCount = useMemo(
    () => products.filter((product) => product.stock > 0).length,
    [products]
  );

  function handleAdd(product: Product) {
    add(product.id);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(""), 1600);
  }

  return (
    <div className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Catálogo / periféricos e tecnologia</p>
<h1>Periféricos para o seu setup.</h1>
          <p className="hero-copy">
            Teclados, mouses, áudio e acessórios com preço, estoque e condições de
            pagamento em cada produto. A compra é simulada; preço e estoque são
            conferidos no servidor ao fechar o pedido.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#catalogo">
              Ver catálogo
            </a>
            <Link className="button button-secondary" href="/acompanhar">
              Acompanhar pedido
            </Link>
          </div>
        </div>
        <aside className="hero-panel" aria-label="Condições da loja demonstrativa">
          <h2>Condições</h2>
          <ul>
            <li>5% de desconto no Pix simulado.</li>
            <li>Frete padrão grátis a partir de R$ 299 após o cupom.</li>
            <li>Estoque conferido e baixado ao criar o pedido.</li>
            <li>Pagamento e entrega simulados, sem cobrança real.</li>
          </ul>
          <div className="coupon-callout">
            Cupom: <strong>BEMVINDO10</strong>
            <br />
            10% sobre o subtotal, aplicado no checkout.
          </div>
        </aside>
      </section>

      <section id="catalogo" aria-labelledby="catalogo-titulo">
        <div className="catalog-toolbar">
          <div className="toolbar-grid">
            <div className="field">
              <label htmlFor="busca">Buscar produto</label>
              <input
                id="busca"
                type="search"
                placeholder="Ex.: teclado, mouse, headset..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ordenar">Ordenar por</label>
              <select id="ordenar" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="relevancia">Relevância</option>
                <option value="menor-preco">Menor preço</option>
                <option value="maior-preco">Maior preço</option>
                <option value="nome">Nome</option>
              </select>
            </div>
          </div>
          <div className="category-row" aria-label="Filtrar por categoria">
            {["Todas", ...categories].map((item) => (
              <button
                key={item}
                type="button"
                className={`chip${category === item ? " chip-active" : ""}`}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="section-heading">
          <div>
            <h2 id="catalogo-titulo">Catálogo</h2>
            <p>
              {loading
                ? "Carregando produtos..."
                : `${products.length} itens no catálogo / ${availableCount} em estoque`}
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="empty-state">
            <h2>Nenhum produto encontrado</h2>
            <p>Tente outra busca ou limpe o filtro de categoria.</p>
            <button
              className="button button-primary"
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("Todas");
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}

        <div className="product-grid" aria-live="polite">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <Link href={`/produto/${product.slug}`} aria-label={`Ver detalhes de ${product.name}`}>
                <ProductVisual product={product} />
              </Link>
              <div className="product-body">
                <div className="product-meta">
                  <span>{product.category}</span>
                  {product.badge && <span className="badge">{product.badge}</span>}
                </div>
                <h3>
                  <Link href={`/produto/${product.slug}`}>{product.name}</Link>
                </h3>
                <p>{product.description}</p>
                <div className="price-row">
                  {product.compareAtCents && (
                    <div className="compare-price">{formatBRL(product.compareAtCents)}</div>
                  )}
                  <div className="price">{formatBRL(product.priceCents)}</div>
                  <div className="installments">
                    {formatBRL(Math.round(product.priceCents * 0.95))} no Pix simulado
                  </div>
                </div>
                <div
                  className={
                    product.stock === 0
                      ? "stock-note stock-out"
                      : product.stock <= 5
                        ? "stock-note stock-low"
                        : "stock-note"
                  }
                >
                  {product.stock === 0
                    ? "Esgotado"
                    : product.stock <= 5
                      ? `Últimas ${product.stock} unidades`
                      : `${product.stock} em estoque`}
                </div>
                <div className="card-actions">
                  <button
                    className="button button-primary"
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => handleAdd(product)}
                  >
                    {addedId === product.id ? "Adicionado" : "Adicionar"}
                  </button>
                  <Link className="button button-secondary" href={`/produto/${product.slug}`}>
                    Detalhes
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
