# Frontend Dockerfile (build React app and serve with Nginx)
FROM node:20-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY frontend ./
RUN npm run build

FROM nginx:1.27-alpine AS runtime
# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html
# Nginx config with API proxy
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
