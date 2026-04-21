package com.welhome.auth.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.User;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtServiceTest {

    @Mock
    private JwtProperties properties;

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        // Le décodeur Base64 de JwtService interprète d'abord la chaîne : une suite de 'a' décode en < 256 bits.
        when(properties.getSecret()).thenReturn("k".repeat(64));
        when(properties.getExpirationMs()).thenReturn(3_600_000L);
        jwtService = new JwtService(properties);
    }

    @Test
    void generateToken_thenExtractUsername_andValidate() {
        var principal = User.withUsername("user@welhome.test")
                .password("n/a")
                .roles("USER")
                .build();

        String token = jwtService.generateToken(principal);

        assertThat(jwtService.extractUsername(token)).isEqualTo("user@welhome.test");
        assertThat(jwtService.isTokenValid(token, principal)).isTrue();
    }

    @Test
    void isTokenValid_returnsFalse_whenSubjectDiffers() {
        var userA = User.withUsername("a@test.fr").password("x").roles("USER").build();
        var userB = User.withUsername("b@test.fr").password("x").roles("USER").build();

        String token = jwtService.generateToken(userA);

        assertThat(jwtService.isTokenValid(token, userB)).isFalse();
    }
}
