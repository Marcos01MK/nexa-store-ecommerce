"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function Header() {
  const { count } = useCart();

  return (
    <header className="site-header">
      <div className="demo-strip">
        Loja demonstrativa — pagamento simulado, sem cobrança real
      </div>
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Nexa Store, página inicial">
          <img className="brand-mark" src="/nexa-symbol.png" alt="" width={46} height={46} />
          <span>
            <strong>NEXA</strong>
            <small>STORE</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Navegação principal">
          <Link href="/">Catálogo</Link>
          <Link href="/acompanhar">Acompanhar pedido</Link>
          <Link href="/admin">Admin</Link>
        </nav>
        <Link className="cart-link" href="/carrinho" aria-label={`Carrinho com ${count} item(ns)`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.5 8H6" />
            <circle cx="10" cy="20" r="1.4" />
            <circle cx="17" cy="20" r="1.4" />
          </svg>
          <span>Carrinho</span>
          <strong>{count}</strong>
        </Link>
      </div>
    </header>
  );
}
