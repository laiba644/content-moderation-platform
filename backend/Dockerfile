FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# Directory for uploaded images (mounted as a volume in docker-compose)
RUN mkdir -p uploads

EXPOSE 5000

CMD ["node", "src/server.js"]
