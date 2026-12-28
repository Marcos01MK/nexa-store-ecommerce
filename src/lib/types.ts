export type ProductIcon =
  | "keyboard"
  | "mouse"
  | "headset"
  | "monitor"
  | "webcam"
  | "hub"
  | "storage"
  | "pad";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  specs: string[];
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  icon: ProductIcon;
  accent: string;
  badge: string | null;
}

export type PaymentMethod = "pix" | "cartao";
export type ShippingMethod = "padrao" | "expresso";
export type OrderStatus =
  | "recebido"
  | "pagamento_confirmado"
  | "separando"
  | "enviado"
  | "entregue"
  | "cancelado";

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  cep: string;
  address: string;
  city: string;
  state: string;
}

export interface Pricing {
  subtotalCents: number;
  couponCode: string | null;
  couponDiscountCents: number;
  pixDiscountCents: number;
  shippingCents: number;
  totalCents: number;
}

export interface Order {
  code: string;
  createdAt: string;
  status: OrderStatus;
  customer: Customer;
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
  items: OrderItem[];
  pricing: Pricing;
}

export interface CreateOrderInput {
  customer: Customer;
  items: OrderItemInput[];
  couponCode?: string;
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
  card?: {
    number: string;
    holder: string;
    expiry: string;
    cvv: string;
  };
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  recebido: "Pedido recebido",
  pagamento_confirmado: "Pagamento confirmado",
  separando: "Separando produtos",
  enviado: "Enviado",
  entregue: "Entregue",
  cancelado: "Cancelado"
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
