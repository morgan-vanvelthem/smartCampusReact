# Dev image
FROM forge-registry.iut-larochelle.fr/library/nginx:latest

# Copy nginx config
COPY ./build/nginx/default.conf /etc/nginx/conf.d/default.conf

# Create de app directory
RUN mkdir /app
