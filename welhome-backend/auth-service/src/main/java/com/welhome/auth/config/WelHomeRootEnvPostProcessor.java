package com.welhome.auth.config;

import java.io.BufferedReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.MutablePropertySources;

/**
 * Injecte uniquement {@code JWT_SECRET} depuis le fichier {@code .env} à la racine du dépôt WelHome.
 * Évite de dupliquer le secret dans les YAML versionnés.
 */
public class WelHomeRootEnvPostProcessor implements EnvironmentPostProcessor, Ordered {

    private static final String JWT_KEY = "JWT_SECRET";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String jwt = findJwtSecretFromAncestorEnvFiles();
        if (jwt == null || jwt.isEmpty()) {
            return;
        }
        MutablePropertySources sources = environment.getPropertySources();
        Map<String, Object> map = new HashMap<>();
        map.put(JWT_KEY, jwt);
        sources.addFirst(new MapPropertySource("welhomeRootJwt", map));
    }

    private static String findJwtSecretFromAncestorEnvFiles() {
        Path dir = Path.of(System.getProperty("user.dir", ".")).toAbsolutePath().normalize();
        for (int i = 0; i < 10 && dir != null; i++) {
            Path env = dir.resolve(".env");
            if (Files.isRegularFile(env)) {
                String jwt = readJwtSecret(env);
                if (jwt != null && !jwt.isEmpty()) {
                    return jwt;
                }
            }
            Path parent = dir.getParent();
            if (parent == null || parent.equals(dir)) {
                break;
            }
            dir = parent;
        }
        return null;
    }

    private static String readJwtSecret(Path envFile) {
        try (BufferedReader r = Files.newBufferedReader(envFile, StandardCharsets.UTF_8)) {
            String line;
            while ((line = r.readLine()) != null) {
                line = line.trim();
                if (line.isEmpty() || line.startsWith("#")) {
                    continue;
                }
                if (!line.startsWith(JWT_KEY + "=")) {
                    continue;
                }
                String raw = line.substring(JWT_KEY.length() + 1).trim();
                if (raw.startsWith("\"") && raw.endsWith("\"") && raw.length() >= 2) {
                    return raw.substring(1, raw.length() - 1);
                }
                return raw;
            }
        } catch (Exception ignored) {
            // Tests ou environnement sans .env lisible
        }
        return null;
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
