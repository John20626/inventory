# Stage 1: Build React App
FROM node:22-alpine AS build

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

# Set Vite env variable during build
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:1.25-alpine

COPY --from=build /usr/src/app/dist /usr/share/nginx/html

# Copy custom nginx configuration if needed, or use default
# We can expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
