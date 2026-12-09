FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server/src ./src
COPY server/public ./public
COPY missions ./missions
COPY exams ./exams
ENV NODE_ENV=production MISSIONS_DIR=/app/missions EXAMS_DIR=/app/exams DATA_DIR=/data PORT=3000
EXPOSE 3000
CMD ["node", "src/server.js"]
