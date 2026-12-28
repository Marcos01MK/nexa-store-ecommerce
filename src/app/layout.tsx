import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexa Store — e-commerce demonstrativo",
  description:
    "Loja demonstrativa de periféricos com catálogo, carrinho, checkout simulado, acompanhamento de pedidos e administração de estoque.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }]
  },
  openGraph: {
    title: "Nexa Store — e-commerce demonstrativo",
    description: "Periféricos e tecnologia. Catálogo, carrinho e checkout simulado.",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/nexa-og.png", width: 1200, height: 630, alt: "Símbolo NS da Nexa Store" }]
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <footer className="site-footer">
            <div>
              <strong>Nexa Store</strong>
              <p>
                Loja demonstrativa para portfólio. Produtos, pedidos e pagamentos são
                simulados; nenhuma venda real é realizada.
              </p>
            </div>
            <p className="footer-stack">Next.js / React / TypeScript<br />API Routes em Node.js</p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
