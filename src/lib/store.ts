import { calculatePricing, DomainError, validateQuantity } from "./domain";
import type {
  CreateOrderInput,
  Customer,
  Order,
  OrderStatus,
  Product
} from "./types";
import { ORDER_STATUSES } from "./types";

interface DemoState {
  products: Product[];
  orders: Order[];
  nextOrderNumber: number;
}

const seedProducts: Product[] = [
  {
    id: "prod-teclado-aurora",
    slug: "teclado-mecanico-aurora-75",
    name: "Teclado mecânico Aurora 75",
    category: "Teclados",
    description:
      "Layout compacto de 75%, switches lineares silenciosos e conexão por cabo, Bluetooth ou receptor 2.4 GHz para alternar entre trabalho e jogo sem trocar de teclado.",
    specs: ["Switches hot-swap", "Keycaps PBT", "Bateria de 4.000 mAh", "Layout ABNT2"],
    priceCents: 42990,
    compareAtCents: 52990,
    stock: 14,
    icon: "keyboard",
    accent: "violet",
    badge: "Destaque"
  },
  {
    id: "prod-mouse-vetor",
    slug: "mouse-sem-fio-vetor-pro",
    name: "Mouse sem fio Vetor Pro",
    category: "Mouses",
    description:
      "Sensor óptico de alta precisão, corpo leve de 58 g e cliques ópticos para longas sessões com resposta consistente.",
    specs: ["Sensor de 26.000 DPI", "58 g", "Até 90 h de bateria", "Polling de 1.000 Hz"],
    priceCents: 28990,
    compareAtCents: 34990,
    stock: 22,
    icon: "mouse",
    accent: "teal",
    badge: "Oferta"
  },
  {
    id: "prod-headset-orbit",
    slug: "headset-orbit-anc",
    name: "Headset Orbit ANC",
    category: "Áudio",
    description:
      "Cancelamento ativo de ruído, microfone removível com redução de ruído e almofadas de memória para reuniões e partidas.",
    specs: ["ANC híbrido", "Bluetooth 5.3", "Microfone removível", "Até 45 h de bateria"],
    priceCents: 54990,
    compareAtCents: null,
    stock: 9,
    icon: "headset",
    accent: "amber",
    badge: "Novo"
  },
  {
    id: "prod-monitor-prisma",
    slug: "monitor-prisma-27-qhd",
    name: "Monitor Prisma 27\" QHD",
    category: "Monitores",
    description:
      "Painel IPS QHD de 27 polegadas com 165 Hz, boa cobertura de cor e ajuste de altura para montar um setup limpo.",
    specs: ["2560 × 1440", "165 Hz", "IPS", "Suporte com ajuste de altura"],
    priceCents: 159990,
    compareAtCents: 189990,
    stock: 6,
    icon: "monitor",
    accent: "blue",
    badge: null
  },
  {
    id: "prod-webcam-lume",
    slug: "webcam-lume-2k",
    name: "Webcam Lume 2K",
    category: "Streaming",
    description:
      "Imagem 2K a 60 fps, foco automático e tampa de privacidade física para chamadas nítidas mesmo em luz difícil.",
    specs: ["2K a 60 fps", "Foco automático", "Dois microfones", "Tampa de privacidade"],
    priceCents: 37990,
    compareAtCents: null,
    stock: 17,
    icon: "webcam",
    accent: "rose",
    badge: null
  },
  {
    id: "prod-hub-ponte",
    slug: "hub-usb-c-ponte-8-em-1",
    name: "Hub USB-C Ponte 8 em 1",
    category: "Acessórios",
    description:
      "HDMI 4K, rede gigabit, leitor de cartão e três portas USB em um corpo de alumínio que cabe na mochila.",
    specs: ["HDMI 4K a 60 Hz", "Ethernet gigabit", "USB-C de 100 W", "Leitor SD/microSD"],
    priceCents: 24990,
    compareAtCents: 29990,
    stock: 31,
    icon: "hub",
    accent: "green",
    badge: "Oferta"
  },
  {
    id: "prod-ssd-impulso",
    slug: "ssd-nvme-impulso-1tb",
    name: "SSD NVMe Impulso 1 TB",
    category: "Armazenamento",
    description:
      "Armazenamento PCIe 4.0 para reduzir tempo de boot e carregamento de jogos e projetos pesados.",
    specs: ["1 TB", "PCIe 4.0", "Leitura de até 7.300 MB/s", "Dissipador incluso"],
    priceCents: 49990,
    compareAtCents: 59990,
    stock: 4,
    icon: "storage",
    accent: "cyan",
    badge: "Últimas unidades"
  },
  {
    id: "prod-mousepad-campo",
    slug: "mousepad-campo-xl",
    name: "Mousepad Campo XL",
    category: "Acessórios",
    description:
      "Superfície de tecido de baixa fricção com base antiderrapante e bordas costuradas para cobrir teclado e mouse.",
    specs: ["900 × 400 mm", "Espessura de 4 mm", "Bordas costuradas", "Base antiderrapante"],
    priceCents: 11990,
    compareAtCents: null,
    stock: 0,
    icon: "pad",
    accent: "slate",
    badge: "Esgotado"
  }
];

function seedOrders(products: Product[]): Order[] {
  const mouse = products[1];
  const hub = products[5];
  const keyboard = products[0];
  const firstItems = [
    {
      productId: mouse.id,
      slug: mouse.slug,
      name: mouse.name,
      unitPriceCents: mouse.priceCents,
      quantity: 1,
      lineTotalCents: mouse.priceCents
    },
    {
      productId: hub.id,
      slug: hub.slug,
      name: hub.name,
      unitPriceCents: hub.priceCents,
      quantity: 1,
      lineTotalCents: hub.priceCents
    }
  ];
  const secondItems = [
    {
      productId: keyboard.id,
      slug: keyboard.slug,
      name: keyboard.name,
      unitPriceCents: keyboard.priceCents,
      quantity: 1,
      lineTotalCents: keyboard.priceCents
    }
  ];

  return [
    {
      code: "NEXA-1001",
      createdAt: "2026-12-27T14:20:00.000Z",
      status: "enviado",
      customer: {
        name: "Cliente demonstrativo",
        email: "cliente@exemplo.com",
        phone: "(61) 90000-0000",
        cep: "70000-000",
        address: "Endereço demonstrativo",
        city: "Brasília",
        state: "DF"
      },
      paymentMethod: "pix",
      shippingMethod: "padrao",
      items: firstItems,
      pricing: calculatePricing({
        subtotalCents: firstItems.reduce((sum, item) => sum + item.lineTotalCents, 0),
        paymentMethod: "pix",
        shippingMethod: "padrao"
      })
    },
    {
      code: "NEXA-1002",
      createdAt: "2026-12-28T12:05:00.000Z",
      status: "separando",
      customer: {
        name: "Cliente demonstrativo",
        email: "cliente@exemplo.com",
        phone: "(61) 90000-0000",
        cep: "70000-000",
        address: "Endereço demonstrativo",
        city: "Brasília",
        state: "DF"
      },
      paymentMethod: "cartao",
      shippingMethod: "expresso",
      items: secondItems,
      pricing: calculatePricing({
        subtotalCents: secondItems[0].lineTotalCents,
        couponCode: "BEMVINDO10",
        paymentMethod: "cartao",
        shippingMethod: "expresso"
      })
    }
  ];
}

function createState(): DemoState {
  const products = structuredClone(seedProducts);
  return {
    products,
    orders: seedOrders(products),
    nextOrderNumber: 1003
  };
}

const globalState = globalThis as typeof globalThis & {
  __nexaStore?: DemoState;
};

function state(): DemoState {
  if (!globalState.__nexaStore) {
    globalState.__nexaStore = createState();
  }
  return globalState.__nexaStore;
}

export function resetDemoStore(): void {
  globalState.__nexaStore = createState();
}

export function listProducts(input: {
  query?: string;
  category?: string;
  sort?: string;
} = {}): Product[] {
  const query = input.query?.trim().toLocaleLowerCase("pt-BR") ?? "";
  const category = input.category?.trim() ?? "";
  let products = state().products.filter((product) => {
    const matchesQuery =
      !query ||
      `${product.name} ${product.category} ${product.description}`
        .toLocaleLowerCase("pt-BR")
        .includes(query);
    const matchesCategory = !category || category === "Todas" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  products = [...products];
  if (input.sort === "menor-preco") {
    products.sort((a, b) => a.priceCents - b.priceCents);
  } else if (input.sort === "maior-preco") {
    products.sort((a, b) => b.priceCents - a.priceCents);
  } else if (input.sort === "nome") {
    products.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  } else {
    products.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  }
  return structuredClone(products);
}

export function listCategories(): string[] {
  return [...new Set(state().products.map((product) => product.category))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );
}

export function getProductBySlug(slug: string): Product {
  const product = state().products.find((item) => item.slug === slug);
  if (!product) {
    throw new DomainError("Produto não encontrado.", 404, "PRODUTO_NAO_ENCONTRADO");
  }
  return structuredClone(product);
}

function requireText(value: unknown, field: string, minLength = 2): string {
  if (typeof value !== "string" || value.trim().length < minLength) {
    throw new DomainError(`Preencha o campo ${field}.`);
  }
  return value.trim();
}

function validateCustomer(customer: Customer): Customer {
  if (!customer || typeof customer !== "object") {
    throw new DomainError("Dados do cliente são obrigatórios.");
  }
  const validated = {
    name: requireText(customer.name, "nome completo", 3),
    email: requireText(customer.email, "e-mail", 5),
    phone: requireText(customer.phone, "telefone", 8),
    cep: requireText(customer.cep, "CEP", 8),
    address: requireText(customer.address, "endereço", 5),
    city: requireText(customer.city, "cidade", 2),
    state: requireText(customer.state, "UF", 2).toUpperCase()
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(validated.email)) {
    throw new DomainError("Informe um e-mail válido.");
  }
  if (!/^\d{5}-?\d{3}$/.test(validated.cep)) {
    throw new DomainError("Informe um CEP válido no formato 00000-000.");
  }
  if (!/^[A-Z]{2}$/.test(validated.state)) {
    throw new DomainError("Informe a UF com duas letras.");
  }
  return validated;
}

function validateCard(input: CreateOrderInput): void {
  if (input.paymentMethod !== "cartao") {
    return;
  }
  if (!input.card) {
    throw new DomainError("Preencha os dados do cartão simulado.");
  }
  const number = input.card.number.replace(/\D/g, "");
  if (number.length < 13 || number.length > 19) {
    throw new DomainError("Informe um número de cartão simulado válido.");
  }
  requireText(input.card.holder, "nome impresso no cartão", 3);
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(input.card.expiry.trim())) {
    throw new DomainError("Informe a validade do cartão no formato MM/AA.");
  }
  if (!/^\d{3,4}$/.test(input.card.cvv.trim())) {
    throw new DomainError("Informe o código de segurança do cartão simulado.");
  }
}

export function createOrder(input: CreateOrderInput): Order {
  if (!input || typeof input !== "object") {
    throw new DomainError("Dados do pedido são obrigatórios.");
  }
  if (input.paymentMethod !== "pix" && input.paymentMethod !== "cartao") {
    throw new DomainError("Forma de pagamento inválida.");
  }
  if (input.shippingMethod !== "padrao" && input.shippingMethod !== "expresso") {
    throw new DomainError("Forma de entrega inválida.");
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new DomainError("O carrinho está vazio.");
  }

  const customer = validateCustomer(input.customer);
  validateCard(input);

  const merged = new Map<string, number>();
  for (const item of input.items) {
    if (!item || typeof item.productId !== "string") {
      throw new DomainError("Item do carrinho inválido.");
    }
    const quantity = validateQuantity(item.quantity);
    merged.set(item.productId, (merged.get(item.productId) ?? 0) + quantity);
  }

  const current = state();
  const resolved = [...merged.entries()].map(([productId, quantity]) => {
    validateQuantity(quantity);
    const product = current.products.find((item) => item.id === productId);
    if (!product) {
      throw new DomainError("Um dos produtos do carrinho não existe mais.", 404, "PRODUTO_NAO_ENCONTRADO");
    }
    if (quantity > product.stock) {
      throw new DomainError(
        product.stock === 0
          ? `${product.name} está esgotado.`
          : `Estoque insuficiente para ${product.name}. Restam ${product.stock} unidade(s).`,
        409,
        "ESTOQUE_INSUFICIENTE"
      );
    }
    return { product, quantity };
  });

  const items = resolved.map(({ product, quantity }) => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    unitPriceCents: product.priceCents,
    quantity,
    lineTotalCents: product.priceCents * quantity
  }));
  const pricing = calculatePricing({
    subtotalCents: items.reduce((sum, item) => sum + item.lineTotalCents, 0),
    couponCode: input.couponCode,
    paymentMethod: input.paymentMethod,
    shippingMethod: input.shippingMethod
  });

  for (const { product, quantity } of resolved) {
    product.stock -= quantity;
    if (product.stock === 0) {
      product.badge = "Esgotado";
    }
  }

  const order: Order = {
    code: `NEXA-${current.nextOrderNumber}`,
    createdAt: new Date().toISOString(),
    status: input.paymentMethod === "pix" ? "pagamento_confirmado" : "recebido",
    customer,
    paymentMethod: input.paymentMethod,
    shippingMethod: input.shippingMethod,
    items,
    pricing
  };
  current.nextOrderNumber += 1;
  current.orders.unshift(order);
  return structuredClone(order);
}

export function getOrder(code: string): Order {
  const normalized = code.trim().toUpperCase();
  const order = state().orders.find((item) => item.code === normalized);
  if (!order) {
    throw new DomainError("Pedido não encontrado. Confira o código e tente de novo.", 404, "PEDIDO_NAO_ENCONTRADO");
  }
  return structuredClone(order);
}

export function listOrders(): Order[] {
  return structuredClone(state().orders);
}

export function updateOrderStatus(code: string, status: OrderStatus): Order {
  if (!ORDER_STATUSES.includes(status)) {
    throw new DomainError("Status de pedido inválido.");
  }
  const current = state();
  const order = current.orders.find((item) => item.code === code.trim().toUpperCase());
  if (!order) {
    throw new DomainError("Pedido não encontrado.", 404, "PEDIDO_NAO_ENCONTRADO");
  }

  if (order.status !== "cancelado" && status === "cancelado") {
    for (const item of order.items) {
      const product = current.products.find((candidate) => candidate.id === item.productId);
      if (product) {
        product.stock += item.quantity;
        if (product.badge === "Esgotado") {
          product.badge = null;
        }
      }
    }
  }

  if (order.status === "cancelado" && status !== "cancelado") {
    for (const item of order.items) {
      const product = current.products.find((candidate) => candidate.id === item.productId);
      if (!product || product.stock < item.quantity) {
        throw new DomainError(
          "Não há estoque suficiente para reativar este pedido.",
          409,
          "ESTOQUE_INSUFICIENTE"
        );
      }
    }
    for (const item of order.items) {
      const product = current.products.find((candidate) => candidate.id === item.productId);
      if (product) {
        product.stock -= item.quantity;
      }
    }
  }

  order.status = status;
  return structuredClone(order);
}

export function updateProductStock(productId: string, stock: unknown): Product {
  if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0 || stock > 9999) {
    throw new DomainError("O estoque deve ser um número inteiro entre 0 e 9999.");
  }
  const product = state().products.find((item) => item.id === productId);
  if (!product) {
    throw new DomainError("Produto não encontrado.", 404, "PRODUTO_NAO_ENCONTRADO");
  }
  product.stock = stock;
  if (stock === 0) {
    product.badge = "Esgotado";
  } else if (product.badge === "Esgotado") {
    product.badge = null;
  }
  return structuredClone(product);
}

export function adminSummary() {
  const current = state();
  const activeOrders = current.orders.filter((order) => order.status !== "cancelado");
  const revenueCents = activeOrders.reduce((sum, order) => sum + order.pricing.totalCents, 0);
  return {
    revenueCents,
    ordersCount: current.orders.length,
    activeOrdersCount: activeOrders.length,
    averageTicketCents: activeOrders.length
      ? Math.round(revenueCents / activeOrders.length)
      : 0,
    unitsSold: activeOrders.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    ),
    lowStockProducts: current.products.filter((product) => product.stock > 0 && product.stock <= 5).length,
    outOfStockProducts: current.products.filter((product) => product.stock === 0).length,
    totalStockUnits: current.products.reduce((sum, product) => sum + product.stock, 0)
  };
}
