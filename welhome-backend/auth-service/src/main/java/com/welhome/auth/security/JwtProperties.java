package com.welhome.auth.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "welhome.jwt")
public class JwtProperties {

    /**
     * Clé HMAC (≥ 256 bits pour HS256). Surchargeable via JWT_SECRET en production.
     */
    private String secret = "WelHomeDevSecretKeyMustBeAtLeast256BitsLongForJwtHS256DoNotUseInProd";

    private long expirationMs = 86_400_000L;

    public String getSecret() {
        return secret;
    }

    public void setSecret(String secret) {
        this.secret = secret;
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public void setExpirationMs(long expirationMs) {
        this.expirationMs = expirationMs;
    }
}
