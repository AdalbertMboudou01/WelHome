FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY sante-service.csproj .
RUN dotnet restore sante-service.csproj
# Copie explicite : ni les tests, ni les dossiers bin/ et obj/ de la machine hôte.
COPY *.cs appsettings.json ./
COPY Controllers ./Controllers
COPY Data ./Data
COPY Models ./Models
COPY Security ./Security
RUN dotnet publish sante-service.csproj -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:8.0-alpine
WORKDIR /app
COPY --from=build /out .
# Program.cs crée un dossier var/ au démarrage : il doit appartenir à l'utilisateur du service.
RUN adduser -D -H -u 10001 welhome && mkdir var && chown 10001 var
USER 10001
ENV ASPNETCORE_URLS=http://+:8083
EXPOSE 8083
HEALTHCHECK --interval=5s --timeout=5s --start-period=30s --retries=10 \
  CMD wget -q -O /dev/null http://127.0.0.1:8083/api/health || exit 1
CMD ["dotnet", "sante-service.dll"]
