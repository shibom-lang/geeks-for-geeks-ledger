# Geeks for Geeks Ledger

A small Node/Express point-of-sale demo with inventory, HSN-based GST pricing, printable invoices, and a customer Khata ledger.

## Run locally

```sh
npm install
cp config.example.js config.js
cp data/db.example.json data/db.json
ADMIN_KEY='choose-a-local-secret' npm start
```

`config.js`, `data/db.json`, and `.env` files are ignored by Git because they may contain local credentials, shop details, or customer and transaction data. Set `ADMIN_KEY` in your shell before starting the server. Do not commit real customer information.

Run the available Node tests with `node --test`.
