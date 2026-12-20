FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Les tests tournent dans la CI, pas pendant la construction de l'image.
RUN mvn -q -B -DskipTests package && mv target/auth-service-*.jar /app.jar

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN adduser -D -H -u 10001 welhome
COPY --from=build /app.jar app.jar
USER 10001
EXPOSE 8085
HEALTHCHECK --interval=5s --timeout=5s --start-period=90s --retries=10 \
  CMD wget -q -O /dev/null http://127.0.0.1:8085/actuator/health || exit 1
CMD ["java", "-jar", "app.jar"]
