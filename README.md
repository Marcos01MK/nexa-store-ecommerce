# Nexa Store — e-commerce demonstrativo

A **Nexa Store** é um e-commerce demonstrativo de periféricos e tecnologia, criado como projeto de portfólio. Ele simula a jornada completa de uma loja virtual — catálogo, carrinho, checkout, criação e acompanhamento de pedido e operação administrativa — sem cliente, vendas ou pagamentos reais.

> **Importante:** produtos, pedidos, cupons e pagamentos são fictícios. Não informe dados reais de cartão. Nenhuma cobrança é processada.

## Problema

Uma loja virtual precisa fazer mais do que exibir produtos: ela deve impedir que o navegador dite preços, validar estoque antes de confirmar a compra, calcular descontos e frete de forma consistente e permitir acompanhar o pedido depois do checkout.

Este projeto demonstra essas regras em uma aplicação full-stack enxuta, com interface em português do Brasil e API própria rodando em Node.js.

## Solução

A aplicação foi construída com **Next.js App Router, React e TypeScript**. As telas consomem API Routes do próprio Next.js, executadas no runtime Node.js. O servidor é a fonte de verdade para preço, cupom, desconto Pix, frete, estoque e total do pedido.

O carrinho fica salvo no navegador. Produtos e pedidos demonstrativos ficam em memória no servidor, com dados iniciais (seed), para o projeto rodar sem conta externa, banco ou chaves de API.

## Funcionalidades

### Loja

- Catálogo com 8 produtos demonstrativos de periféricos e tecnologia.
- Busca por texto, filtro por categoria e ordenação por relevância, preço ou nome.
- Página de detalhe com descrição, especificações, preço, desconto Pix e estoque.
- Carrinho persistente no navegador, com alteração de quantidade e remoção de itens.
- Checkout com validação de cliente, endereço, entrega e pagamento simulado.
- Cupons demonstrativos:
  - `BEMVINDO10`: 10% de desconto no subtotal.
  - `NEXA15`: 15% de desconto no subtotal.
- Pix simulado com 5% de desconto sobre o subtotal após o cupom.
- Frete padrão grátis quando o subtotal após o cupom atinge R$ 299,00.
- Frete expresso com valor reduzido a partir do mesmo limite.
- Cartão apenas simulado e validado por formato; o número não é armazenado.
- Criação real do pedido pela API, com código próprio e baixa de estoque.
- Consulta e acompanhamento do status pelo código do pedido.

### Administração demonstrativa

- Indicadores derivados dos pedidos em memória: receita demonstrativa, quantidade de pedidos, ticket médio, unidades e alertas de estoque.
- Lista de pedidos com itens, total e status.
- Alteração de status do pedido.
- Cancelamento com devolução automática dos itens ao estoque.
- Reativação de pedido cancelado com nova conferência de estoque.
- Ajuste manual do estoque de cada produto.

A área administrativa **não possui autenticação** porque é apenas uma demonstração local/de portfólio. Ela não deve ser exposta como painel real sem login, permissões e auditoria.

## Regras de negócio

- Valores monetários são tratados em centavos inteiros para evitar erros de ponto flutuante.
- O cliente envia apenas produto, quantidade, cupom, entrega e forma de pagamento.
- O servidor busca o preço atual de cada produto e recalcula:
  1. subtotal;
  2. desconto do cupom;
  3. desconto Pix, quando aplicável;
  4. frete;
  5. total final.
- Quantidades devem ser inteiras, entre 1 e 10 por produto.
- Itens repetidos no carrinho são agrupados antes da validação.
- Produto inexistente retorna erro `404`.
- Estoque insuficiente retorna erro `409` e não cria pedido nem altera estoque.
- Ao criar o pedido, o estoque é baixado no servidor.
- Pedido pago com Pix simulado nasce como `pagamento_confirmado`.
- Pedido com cartão simulado nasce como `recebido`.

## Arquitetura

```text
src/
  app/
    page.tsx                    Catálogo e busca
    produto/[slug]/page.tsx     Detalhe do produto
    carrinho/page.tsx           Carrinho
    checkout/page.tsx           Checkout simulado
    acompanhar/page.tsx         Busca por código do pedido
    pedido/[code]/page.tsx      Sucesso e acompanhamento
    admin/page.tsx              Painel administrativo demonstrativo
    api/
      products/                 Catálogo e detalhe
      orders/                   Criação e consulta de pedidos
      admin/                    Resumo, status e estoque
  components/
    CartProvider.tsx            Estado e persistência do carrinho
    Header.tsx                  Navegação principal
    ProductVisual.tsx           Desenhos lineares dos produtos em SVG
    useCartProducts.ts          Ligação entre carrinho e catálogo
  lib/
    domain.ts                   Preços, cupons, frete, Pix e erros
    store.ts                    Seed, pedidos, estoque e regras do servidor
    types.ts                    Tipos compartilhados
    http.ts                     Respostas de erro da API
tests/
  domain.test.ts                Testes de cálculo
  store.test.ts                 Testes de pedido e estoque
```

A identidade visual é preto, branco e cinzas neutros, com grade rígida, fios de 1 px e preços em fonte monoespaçada. O símbolo NS aparece no cabeçalho, no favicon e na imagem de compartilhamento. Os produtos usam desenhos lineares em SVG, sem imagens externas que possam quebrar.

## API

Todas as rotas abaixo rodam em Node.js (`runtime = "nodejs"`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/products?q=&categoria=&ordenar=` | Lista produtos com busca, categoria e ordenação |
| `GET` | `/api/products/[slug]` | Detalhe de um produto |
| `POST` | `/api/orders` | Cria pedido, recalcula valores e baixa estoque |
| `GET` | `/api/orders/[code]` | Consulta um pedido pelo código |
| `GET` | `/api/admin/summary` | Resumo, pedidos e produtos para o painel |
| `PATCH` | `/api/admin/orders/[code]` | Atualiza o status de um pedido |
| `PATCH` | `/api/admin/products/[id]` | Atualiza o estoque de um produto |

Exemplo resumido de criação de pedido:

```json
{
  "customer": {
    "name": "Cliente Demonstrativo",
    "email": "cliente@exemplo.com",
    "phone": "(61) 99999-9999",
    "cep": "70000-000",
    "address": "Rua Exemplo, 100",
    "city": "Brasília",
    "state": "DF"
  },
  "items": [
    { "productId": "prod-mouse-vetor", "quantity": 1 }
  ],
  "couponCode": "BEMVINDO10",
  "paymentMethod": "pix",
  "shippingMethod": "padrao"
}
```

Repare que o exemplo não envia preço nem total: esses valores são responsabilidade do servidor.

## Como rodar

Pré-requisitos:

- Node.js 20 ou superior.
- npm.

Instale as dependências e inicie o ambiente de desenvolvimento:

```bash
npm install
npm run dev
```

Depois abra `http://localhost:3000`.

Para testar o fluxo sem criar um pedido, consulte `NEXA-1001` ou `NEXA-1002` na página de acompanhamento.

## Scripts

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Executa os testes automatizados com Vitest |
| `npm run typecheck` | Verifica os tipos com TypeScript |
| `npm run build` | Gera o build de produção |
| `npm start` | Inicia o servidor a partir do build |

## Testes

Os testes cobrem as regras mais críticas:

- ordem de aplicação de cupom, Pix e frete;
- frete grátis e frete expresso reduzido;
- rejeição de cupom inválido;
- criação de pedido com recálculo no servidor;
- baixa de estoque;
- estoque insuficiente sem efeitos colaterais;
- produto esgotado e quantidade inválida;
- cancelamento com devolução de estoque;
- reativação com nova baixa;
- atualização administrativa de estoque;
- filtro e ordenação do catálogo.

## Decisões técnicas

- **Next.js full-stack:** interface e API no mesmo projeto, sem precisar de um servidor Express separado para demonstrar Node.js.
- **API Routes em Node.js:** as regras de pedido e estoque rodam no servidor, não apenas no navegador.
- **TypeScript:** contratos compartilhados entre telas, API e domínio.
- **Dinheiro em centavos:** evita arredondamentos imprevisíveis em descontos e totais.
- **Persistência em memória:** suficiente para demonstração e testes, sem custo ou configuração externa.
- **Carrinho no navegador:** mantém a seleção entre páginas e recarregamentos sem exigir conta.
- **Sem imagens externas:** reduz dependências e evita links quebrados.
- **Sem comentários no código:** o código foi mantido limpo para publicação, com nomes e estrutura explicando a intenção.

## Limitações honestas

Este projeto **não está pronto para vender de verdade**. As principais limitações são:

- Produtos e pedidos ficam em memória e são reiniciados quando o processo do servidor reinicia.
- Não há banco de dados, autenticação de cliente ou autenticação administrativa.
- Pagamento Pix e cartão são simulados; não há gateway, webhook ou conciliação.
- Não há cálculo real de frete, emissão fiscal, e-mails transacionais ou integração logística.
- O acompanhamento usa apenas o código do pedido; em produção seria necessário proteger dados pessoais.
- Não há painel de cadastro completo de produtos, imagens enviadas por usuário ou gestão de cupons.
- Os indicadores do admin representam somente os pedidos demonstrativos em memória.

## Próximos passos para produção

1. Trocar a memória por PostgreSQL/Supabase, com transações para pedido e estoque.
2. Adicionar autenticação e permissões para clientes e administradores.
3. Integrar um gateway de pagamento real, com webhooks idempotentes.
4. Calcular frete por CEP e transportadora.
5. Enviar e-mails de confirmação e atualização de status.
6. Adicionar observabilidade, rate limiting, testes de integração HTTP e CI.
7. Publicar em uma plataforma como Vercel, com variáveis de ambiente guardadas fora do repositório.

## Licença e uso

Projeto demonstrativo de portfólio. Os nomes de produtos são fictícios e não representam uma loja, cliente ou operação comercial real.

## Créditos

Projeto de Marcos Rocha (Saurus/MK23), desenvolvido com auxílio de IA (Muse) na implementação, nos testes e na documentação.
