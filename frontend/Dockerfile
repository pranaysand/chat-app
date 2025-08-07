FROM node:20-alpine

WORKDIR /

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

# Use serve to serve build folder
RUN npm install -g serve

CMD ["serve", "-s", "build", "-l", "3000"]
