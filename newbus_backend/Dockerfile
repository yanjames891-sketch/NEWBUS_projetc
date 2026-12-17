FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3333

# Instala dependências do backend aproveitando cache de camadas
COPY newbus_backend/package*.json ./newbus_backend/
RUN cd newbus_backend && npm install --omit=dev && npm cache clean --force

# Copia backend e frontend mantendo a estrutura de pastas
COPY --chown=node:node newbus_backend ./newbus_backend
COPY --chown=node:node newbus_frondend ./newbus_frondend

WORKDIR /app/newbus_backend
USER node

EXPOSE 3333

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:' + (process.env.PORT || 3333) + '/api/status', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "index.js"]
