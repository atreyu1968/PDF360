FROM node:22-alpine
WORKDIR /app
COPY server.mjs admin.mjs ./
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 8787
CMD ["node","server.mjs"]
