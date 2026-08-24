
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

FROM base AS api
CMD ["npm", "run", "dev"]

FROM base AS worker
CMD ["npm", "run", "dev:worker"]