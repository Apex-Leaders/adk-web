# Stage 1: Build the React application
FROM node:18-alpine AS build

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json to leverage Docker cache
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application source code
COPY . .

# Build the application for production
RUN npm run build

# Stage 2: Serve the application from a lightweight server
FROM node:18-alpine

WORKDIR /app

# Install serve to run the production build
RUN npm install -g serve

# Copy the build output from the build stage
COPY --from=build /app/build .

# Expose the port the server will run on
EXPOSE 3000

# Command to serve the app
# The -s flag ensures that the app is served correctly with client-side routing
CMD ["serve", "-s", "."]
