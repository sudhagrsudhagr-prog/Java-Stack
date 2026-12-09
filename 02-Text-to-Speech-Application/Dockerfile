
# Stage 1: Build React frontend
FROM node:22-alpine AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


# Stage 2: Build Java backend with React files
FROM maven:3.9-eclipse-temurin-21 AS backend-build

WORKDIR /app/backend

COPY backend/tts-backend/pom.xml ./
COPY backend/tts-backend/src ./src

# Copy React production build into Spring Boot static resources
COPY --from=frontend-build /app/frontend/dist ./src/main/resources/static

RUN mvn -B -DskipTests package


# Stage 3: Production runtime
FROM eclipse-temurin:21-jre

# Install eSpeak NG for speech generation
RUN apt-get update \
    && apt-get install -y --no-install-recommends espeak-ng \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=backend-build /app/backend/target/*.jar /app/app.jar

ENV ESPEAK_NG_PATH=espeak-ng

EXPOSE 8082

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
