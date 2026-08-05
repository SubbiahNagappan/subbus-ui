# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install bun
RUN npm install -g bun

# Copy package files
COPY package.json bun.lockb* ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Build storybook
RUN bun run build-storybook

# Serve stage
FROM nginx:alpine

# Copy built storybook from builder stage
COPY --from=builder /app/storybook-static /usr/share/nginx/html

# Copy nginx config (optional - if you have custom config)
# COPY nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
