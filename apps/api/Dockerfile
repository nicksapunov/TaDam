FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY tsconfig.build.json ./
COPY src/ ./src/
RUN npx tsc --project tsconfig.build.json

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/package.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist/ ./dist/
COPY seed/ ./seed/
EXPOSE 3001
CMD ["node", "dist/index.js"]
