# Build Stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production Stage
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json ./
# Install production dependencies and tsx globally
RUN npm ci --omit=dev && npm install -g tsx

# Copy built frontend assets
COPY --from=builder /app/dist ./dist

# Copy backend source code
COPY --from=builder /app/api ./api

# Set environment variables
ENV NODE_ENV=production
ENV SERVE_STATIC=true
ENV PORT=3000

EXPOSE 3000

# Start the server using tsx
CMD ["tsx", "api/server.ts"]
