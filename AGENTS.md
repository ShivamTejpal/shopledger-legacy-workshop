# ShopLedger Repository Guide

## Technology stack

- Node.js using CommonJS modules.
- Express 4 with `body-parser` for the server and JSON request bodies.
- Browser UI built with plain HTML, CSS, and JavaScript; the browser uses `XMLHttpRequest` to call the API.
- Application data is stored in `data/db.json` as JSON.

## Module map

- `server.js` creates the Express app, serves `public/`, mounts API routers, and serves printable invoice HTML.
- `config.js` contains the port, shop details, tax settings, inventory defaults, and coupon definitions.
- `routes/` contains the API handlers: `products.js` (products and coupons), `orders.js` (orders), `customers.js` (customers and settlements), and `reports.js` (reports, price preview, and export).
- `lib/` contains the business and persistence modules: `store.js` (JSON file and audit log), `orders.js`, `inventory.js`, `pricing.js`, `tax.js`, `coupons.js`, `ledger.js`, `dates.js`, `invoice.js`, and `reports.js`.
- `public/` contains the browser UI: `index.html`, `js/app.js`, and `css/style.css`.
- `data/db.json` is the local JSON data file.
- `docs/architecture.svg` is the existing architecture diagram.

## Available commands

The scripts declared in `package.json` are:

- `npm start` — runs `node server.js`.
- `npm test` — currently runs a placeholder that prints `Error: no test specified` and exits with an error. There is no test suite configured in `package.json`.

## Mandatory development rules

- Write characterization tests before changing behaviour.
- Change only the module relevant to the selected ticket.
- Tests must never access or modify `data/db.json`. Use isolated fixtures or in-memory data instead.
- Do not add dependencies.
