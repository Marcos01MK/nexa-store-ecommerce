"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotalCents: number;
}

export function useCartProducts() {
  const cart = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/products?ordenar=nome");
        const data = (await response.json()) as { products?: Product[]; error?: string };
        if (!response.ok) {
          throw new Error(data.error ?? "Não foi possível carregar os produtos.");
        }
        setProducts(data.products ?? []);
      } catch (caught) {
        setError((caught as Error).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const lines = useMemo<CartLine[]>(() => {
    return cart.items.flatMap((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return [];
      return [
        {
          product,
          quantity: item.quantity,
          lineTotalCents: product.priceCents * item.quantity
        }
      ];
    });
  }, [cart.items, products]);

  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  return { ...cart, products, lines, subtotalCents, loading, error };
}
