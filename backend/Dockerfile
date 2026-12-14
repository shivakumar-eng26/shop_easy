# Use official Node.js 14 as base image
FROM node:16.20.2-buster-slim

WORKDIR /usr/src/app

# Install the database package and backend dependencies.
COPY database/package*.json ./database/
RUN cd database && npm install

COPY backend/package*.json ./backend/
RUN cd backend && npm install

COPY database ./database
COPY backend ./backend
WORKDIR /usr/src/app/backend

EXPOSE 3000

CMD ["npm", "start"]
