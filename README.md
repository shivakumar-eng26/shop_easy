# Shop Easy

## Description

An ecommerce store built with MERN stack, and utilizes third party API's. This ecommerce store enable three main different flows or implementations:

1. Buyers browse the store categories, products and brands
2. Sellers or Merchants manage their own brand component
3. Admins manage and control the entire store components 

### Features:

  * Node provides the backend environment for this application
  * Express middleware is used to handle requests, routes
  * Mongoose schemas to model the application data
  * React for displaying UI components
  * Redux to manage application's state
  * Redux Thunk middleware to handle asynchronous redux actions

## Project structure

* `frontend/` contains the React web app and installable PWA.
* `backend/` contains the Express API, authentication, and application services.
* `database/` contains the MongoDB connection, shared database constants, and Mongoose models.

For a fuller summary of the storefront, setup, and current integration status,
see [Project Overview](docs/PROJECT_OVERVIEW.md).

## Shop Easy demo

Screenshots below show five views of the Shop Easy storefront running locally:
Home, Categories, Cart, Account, and a product category.

| Home screen | Categories |
| --- | --- |
| ![Shop Easy home screen](docs/shop-easy-home-mobile.png) | ![Shop Easy categories](docs/shop-easy-shop-mobile.png) |
| Cart | Account |
| ![Shop Easy cart](docs/shop-easy-cart-mobile.png) | ![Shop Easy account](docs/shop-easy-account-mobile.png) |
| Category products | |
| ![Shop Easy category products](docs/shop-easy-category-mobile.png) | |

### Architecture

![Shop Easy application architecture](docs/shop-easy-architecture.svg)

The React/Redux frontend communicates with the Express API. The backend uses
the shared Mongoose models and connection from `database/` to access MongoDB.

## Docker Guide

To run this project locally you can use docker compose provided in the repository. Here is a guide on how to run this project locally using docker compose.

Clone the repository
```
git clone https://github.com/mohamedsamara/mern-ecommerce.git
```

Edit `docker-compose.yml` and update the values for `MONGO_URI` and `JWT_SECRET`.

Then simply start the docker compose:

```
docker-compose build
docker-compose up
```

## Database Seed

* The seed command will create an admin user in the database
* The email and password are passed with the command as arguments
* Like below command, replace brackets with email and password. 
* For more information, see code [here](backend/utils/seed.js)

```
npm run seed:db -- [email-***@****.com] [password-******]
```

## Install

`npm install` in the project root will install dependencies in `frontend`, `backend`, and `database`. [See package.json](package.json)

Some basic Git commands are:

```
git clone https://github.com/shivakumar-eng26/shop_easy.git
cd shop_easy
npm install
```

## ENV

Create `.env` files for the frontend and backend. See examples:

[Frontend ENV](frontend/.env.example)

[Backend ENV](backend/.env.example)


## Vercel Deployment

The frontend and backend can be deployed from this repository using `frontend/` and `backend/` as their project roots. The backend also uses shared code from `database/`, which must be included in its deployment.

## Start development

```
npm run dev
```

## Languages & tools

- [Node](https://nodejs.org/en/)

- [Express](https://expressjs.com/)

- [Mongoose](https://mongoosejs.com/)

- [React](https://reactjs.org/)

- [Webpack](https://webpack.js.org/)


### Code Formatter

- Add a `.vscode` directory
- Create a file `settings.json` inside `.vscode`
- Install Prettier - Code formatter in VSCode
- Add the following snippet:  

```json

    {
      "editor.formatOnSave": true,
      "prettier.singleQuote": true,
      "prettier.arrowParens": "avoid",
      "prettier.jsxSingleQuote": true,
      "prettier.trailingComma": "none",
      "javascript.preferences.quoteStyle": "single",
    }

```

