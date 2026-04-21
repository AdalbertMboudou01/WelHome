package com.welhome.logement;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

/**
 * Génère des JWT compatibles avec {@code JwtService} (même secret que l’auth-service).
 */
public final class JwtTestTokens {

    private JwtTestTokens() {
    }

    public static String bearerTokenForEmail(String email, String rawSecret) {
        SecretKey key = signingKey(rawSecret);
        Date now = new Date();
        Date exp = new Date(now.getTime() + 86_400_000L);
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", email);
        return Jwts.builder()
                .claims(claims)
                .subject(email)
                .issuedAt(now)
                .expiration(exp)
                .signWith(key)
                .compact();
    }

    private static SecretKey signingKey(String raw) {
        byte[] bytes;
        try {
            bytes = Decoders.BASE64.decode(raw);
        } catch (IllegalArgumentException e) {
            bytes = raw.getBytes(StandardCharsets.UTF_8);
        }
        return Keys.hmacShaKeyFor(bytes);
    }
}
