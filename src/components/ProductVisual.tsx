import type { Product } from "@/lib/types";

const paths: Record<Product["icon"], React.ReactNode> = {
  keyboard: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6" />
    </>
  ),
  mouse: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="5" />
      <path d="M12 7v3" />
    </>
  ),
  headset: (
    <>
      <path d="M4 15v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="2" />
      <rect x="17" y="14" width="4" height="6" rx="2" />
      <path d="M19 20a4 4 0 0 1-4 2h-2" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  webcam: (
    <>
      <circle cx="12" cy="10" r="6" />
      <circle cx="12" cy="10" r="2.4" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  hub: (
    <>
      <rect x="3" y="9" width="18" height="6" rx="3" />
      <path d="M7 12h.01M11 12h.01M15 12h2" />
    </>
  ),
  storage: (
    <>
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M8 8h8M8 12h5" />
      <circle cx="16" cy="16" r="1" />
    </>
  ),
  pad: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M7 15c3-5 7-5 10 0" />
    </>
  )
};

export function ProductVisual({
  product,
  large = false
}: {
  product: Product;
  large?: boolean;
}) {
  return (
    <div
      className={`product-visual${large ? " product-visual-large" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24">{paths[product.icon]}</svg>
      <span className="visual-code">{product.category}</span>
    </div>
  );
}
