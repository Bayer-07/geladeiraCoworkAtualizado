# Sistema de Geladeira Interna

Sistema completo de vendas e controle de estoque para geladeira interna de empresa.

## Tecnologias

- **Frontend:** React 18 + TypeScript + Vite + TailwindCSS
- **Backend:** Node.js + TypeScript + Express + Prisma ORM
- **Banco de dados:** PostgreSQL 16
- **Infraestrutura:** Docker + Docker Compose

## Como rodar

### Pré-requisitos

- Docker
- Docker Compose

### 1. Configurar variáveis de ambiente

```bash
cp backend/.env.example backend/.env
```

Edite `backend/.env` e configure ao menos:
- `PIX_KEY` — sua chave Pix
- `PIX_RECEIVER_NAME` — nome que aparece no Pix
- `PIX_RECEIVER_CITY` — cidade
- `JWT_SECRET` — troque para um valor seguro em produção

### 2. Subir o sistema

```bash
docker compose up
```

Aguarde o banco iniciar, o backend rodar as migrações e o seed, e o frontend ser construído.

- **Frontend:** http://localhost
- **Backend (API):** http://localhost:3001

### Credenciais padrão do admin

- Email: `admin@naty.app`
- Senha: `Naty@2025`

> Acesse a área admin pelo botão discreto na tela inicial ou diretamente em http://localhost/admin/login

---

## Fluxo de compra

1. Tela inicial → **Fazer Compra**
2. Seleção de usuário (pelo nome)
3. Seleção de produtos (com filtro por categoria)
4. Carrinho (ajuste quantidades)
5. Resumo da compra → Confirmar
6. QR Code Pix gerado + código copia e cola
7. Retornar à tela inicial

---

## Comandos úteis

```bash
# Ver logs
docker compose logs -f

# Parar
docker compose down

# Ver banco de dados (Prisma Studio)
docker compose exec backend npx prisma studio

# Recriar tudo (apaga dados!)
docker compose down -v && docker compose up --build
```

---

## Estrutura do projeto

```
fridge-sales-system/
├── docker-compose.yml
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── categories/
│       │   ├── products/
│       │   ├── sales/
│       │   └── dashboard/
│       └── utils/pix.ts
└── frontend/
    └── src/
        ├── pages/
        │   ├── public/   (Home, UserSelection, ProductSelection, Cart, OrderSummary, Payment)
        │   └── admin/    (Login, Dashboard, Users, Products, Categories, Sales, SaleDetail)
        └── contexts/     (CartContext, AuthContext)
```

---

## Notas sobre o Pix

O sistema usa Pix estático (sem gateway). O QR Code é gerado a partir das variáveis de ambiente:

```env
PIX_KEY=sua-chave@email.com
PIX_RECEIVER_NAME=NOME DA EMPRESA
PIX_RECEIVER_CITY=SAO PAULO
PIX_DESCRIPTION=Geladeira Interna
```

O pagamento **não é verificado automaticamente** — a compra é registrada e o estoque é descontado assim que o QR Code é gerado.
