package com.welhome.logement;

import com.welhome.logement.security.JwtProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@SpringBootApplication
@EnableMethodSecurity
@EnableConfigurationProperties(JwtProperties.class)
public class LogementServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(LogementServiceApplication.class, args);
    }
}
