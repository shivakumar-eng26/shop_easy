# Shop Easy Project Overview

Shop Easy is a responsive grocery storefront built with React, an Express API,
and MongoDB. The web app can also be installed as a Progressive Web App (PWA);
the repository does not contain a separate native Android application.

## Demo and architecture

The [README](../README.md#shop-easy-demo) includes screenshots of Home,
Categories, Cart, Account, and a product category, plus the system architecture
diagram. Personal profile values are omitted from the Account screenshot.

![Shop Easy application architecture](shop-easy-architecture.svg)

## Project layout

- `frontend/` contains the React/Redux storefront, responsive layouts, and PWA assets.
- `backend/` contains the Express API, authentication, and application services.
- `database/` contains the MongoDB connection, shared database constants, and Mongoose models.

## Implemented storefront

- Displays 22 grocery and household categories, with a working More/Show less control.
- Seeds 30 products for each category and shows product names, images, and prices.
- Provides responsive layouts and persistent bottom navigation for web and installed PWA use.
- Uses product photo credits at `/images/catalog/credits.html`.

## Running locally

Install dependencies from the repository root and start both app services:

```sh
npm install
npm run dev
```

The development frontend uses `http://localhost:8081`; the backend uses the
port configured in `backend/.env` (3002 in the current local setup). Configure
MongoDB with `MONGO_URI` in `backend/.env`.

Seed demo data with:

```sh
npm run seed:db -- admin@example.com your-password
```

## Integrations and current setup notes

- Google and Facebook sign-in require real provider credentials and matching
  callback URLs in `backend/.env`; without them, those providers remain disabled.
- The catalog downloader is `npm run download:catalog-images`. Its saved manifest
  lists 660 unique Wikimedia Commons photos across 22 categories. At the time
  this document was written, 158 files had downloaded; Wikimedia rate limiting
  may require waiting before resuming the command.
- Docker Compose configuration is in the repository root. Docker was not
  available in the development environment to validate a container build.
