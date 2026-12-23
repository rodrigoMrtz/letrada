# syntax=docker/dockerfile:1

# --- Build ---
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

# Copia só o necessário para baixar dependências primeiro (cache de layer)
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline -DskipTests || true

COPY src/ src/
RUN ./mvnw -B package -DskipTests

# --- Runtime ---
FROM eclipse-temurin:25-jre
WORKDIR /app

RUN groupadd --system spring && useradd --system --gid spring spring
USER spring:spring

COPY --from=build /app/target/letrada-*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java -XX:MaxRAMPercentage=75.0 -jar app.jar"]
