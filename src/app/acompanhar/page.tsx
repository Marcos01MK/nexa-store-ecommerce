"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function TrackPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (normalized) {
      router.push(`/pedido/${encodeURIComponent(normalized)}`);
    }
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">Pedidos / consulta por código</p>
      <h1 className="page-title">Acompanhar pedido</h1>
      <section className="panel" style={{ maxWidth: 680 }}>
        <p style={{ color: "var(--muted)", lineHeight: 1.65 }}>
          Informe o código recebido no fechamento da compra. Para consultar um exemplo,
          use um dos pedidos demonstrativos <strong>NEXA-1001</strong> ou <strong>NEXA-1002</strong>.
        </p>
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="codigo">Código do pedido</label>
            <input
              id="codigo"
              required
              placeholder="NEXA-1001"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
            />
          </div>
          <button className="button button-primary" type="submit" style={{ marginTop: "1rem" }}>
            Consultar status
          </button>
        </form>
      </section>
    </div>
  );
}
