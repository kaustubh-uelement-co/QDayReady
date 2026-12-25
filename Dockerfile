FROM node:22-slim
WORKDIR /app
COPY server.js ./
COPY public ./public
RUN mkdir /data && chown node /data
ENV PORT=8080 DATA_DIR=/data NODE_ENV=production
USER node
VOLUME /data
EXPOSE 8080
HEALTHCHECK CMD node -e "fetch('http://localhost:8080/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node","--disable-warning=ExperimentalWarning","server.js"]
