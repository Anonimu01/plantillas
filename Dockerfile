FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY . .
RUN addgroup -S sabor && adduser -S sabor -G sabor \
    && chown -R sabor:sabor /app
USER sabor

EXPOSE 8080
CMD ["sh", "scripts/start-container.sh"]
