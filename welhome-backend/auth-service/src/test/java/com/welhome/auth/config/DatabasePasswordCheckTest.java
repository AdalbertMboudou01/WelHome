package com.welhome.auth.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import static org.assertj.core.api.Assertions.assertThat;

class DatabasePasswordCheckTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withUserConfiguration(DatabasePasswordCheck.class)
            .withPropertyValues("spring.datasource.url=jdbc:postgresql://127.0.0.1:15432/welhome_auth");

    @Test
    void refuseLeDemarrageSansMotDePasse() {
        runner.withPropertyValues("spring.datasource.password=")
                .run(context -> assertThat(context).getFailure().hasMessageContaining("DATABASE_PASSWORD manquant"));
    }

    @Test
    void demarreAvecUnMotDePasse() {
        runner.withPropertyValues("spring.datasource.password=valeur-de-test")
                .run(context -> assertThat(context).hasNotFailed());
    }
}
