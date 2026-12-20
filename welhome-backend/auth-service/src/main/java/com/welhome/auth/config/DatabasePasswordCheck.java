package com.welhome.auth.config;

import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.util.StringUtils;

/**
 * Refuse le démarrage sur PostgreSQL sans mot de passe, avant toute tentative de connexion.
 */
@Configuration
public class DatabasePasswordCheck {

    @Bean
    static BeanFactoryPostProcessor requireDatabasePassword(Environment env) {
        return beanFactory -> {
            boolean postgres = env.getProperty("spring.datasource.url", "").startsWith("jdbc:postgresql:");
            if (postgres && !StringUtils.hasText(env.getProperty("spring.datasource.password"))) {
                throw new IllegalStateException(
                        "DATABASE_PASSWORD manquant : définissez le mot de passe de la base auth (voir .env.example).");
            }
        };
    }
}
