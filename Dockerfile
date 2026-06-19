# Stage 1: Compile and Build angular codebase
FROM node:18-alpine as build
WORKDIR /app/src
COPY package*.json ./
RUN npm ci
COPY . ./
ARG ENV_ARG
ENV ENV_VAR=${ENV_ARG}
RUN npm run build:${ENV_VAR}

# Stage 2: Serve app with nginx server
FROM nginx:latest

COPY --from=build /app/src/dist/fast-fisio-web-app/browser /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80