# Prime Link Commerce OS

A multi-tenant preorder, commerce, payment-verification, and fulfillment MVP built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Operational flow

1. Provision an `Organization` and `Store` through Prisma/admin tooling.
2. Merchant creates products and preorder batches using tenant-scoped APIs.
3. Customers order at `/store/:slug`, without an account, then submit a manual transfer reference at `/api/payments/manual`.
4. An authorized merchant confirms/rejects payment; payment events and audit entries are persisted.
5. Customers track their sanitized order journey at `/order/:orderNumber`; operators move fulfillment/delivery using guarded state transitions.

## Local setup

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev
```

Production configuration must set a strong `PAYMENT_WEBHOOK_SECRET` and use authenticated server-side merchant routes (the API endpoints are intentionally the domain layer to connect to an auth provider such as Auth.js before deployment).
