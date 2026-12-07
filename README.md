# Keypop

Flights, stays and rental cars in Colombia (Spanish / English), with three roles and a travel assistant.

## Run
    npm install
    npm run dev        # http://localhost:3000
    npm test

## Demo accounts (development only)
Password for all: `keypop-demo-123`
- `admin@keypop.test` — administrator: approves providers, disables accounts, removes offers
- `proveedor@keypop.test` — travel provider: publishes offers, sees their bookings
- `usuario@keypop.test` — traveller: searches, books, cancels

Data lives in `data/keypop.db`; delete it to reset. Demo accounts are never created in production.

## Assistant
Requires login. Put `ANTHROPIC_API_KEY` in `.env.local` (or sign in with `ant auth login`) to use Claude.
Without credentials it answers in basic keyword mode.

## Not included yet
Payments, real airline/hotel/car integrations, email verification, password reset,
and creating the first production administrator (set `role = 'admin'` in the database).
