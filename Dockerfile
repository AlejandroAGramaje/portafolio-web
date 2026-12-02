FROM nginx:stable-alpine

# Config propia del bloque server (el nginx.conf principal se queda el de serie)
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Web ya compilada por `npm run build` (en local o en el pipeline)
COPY dist/ /usr/share/nginx/html/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1