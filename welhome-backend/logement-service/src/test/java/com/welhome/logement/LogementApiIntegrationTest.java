package com.welhome.logement;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@TestPropertySource(properties = {
        "welhome.jwt.secret=WelHomeDevSecretKeyMustBeAtLeast256BitsLongForJwtHS256DoNotUseInProd"
})
class LogementApiIntegrationTest {

    private static final String SECRET = "WelHomeDevSecretKeyMustBeAtLeast256BitsLongForJwtHS256DoNotUseInProd";

    @Autowired
    private MockMvc mockMvc;

    @Nested
    @DisplayName("Santé")
    class Health {

        @Test
        void health_withoutAuth() throws Exception {
            mockMvc.perform(get("/api/health").accept(MediaType.APPLICATION_JSON))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("UP"))
                    .andExpect(jsonPath("$.service").value("logement-service"));
        }
    }

    @Nested
    @DisplayName("/api/logement/ressources")
    class Resources {

        @Test
        void withoutToken_returns401() throws Exception {
            mockMvc.perform(get("/api/logement/ressources"))
                    .andExpect(status().isUnauthorized());
        }

        @Test
        void withValidToken_returnsGuides() throws Exception {
            String token = JwtTestTokens.bearerTokenForEmail("etudiant@welhome.test", SECRET);
            mockMvc.perform(get("/api/logement/ressources")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$", hasSize(3)))
                    .andExpect(jsonPath("$[0].category").exists());
        }

        @Test
        void getById_returns404_whenMissing() throws Exception {
            String token = JwtTestTokens.bearerTokenForEmail("etudiant@welhome.test", SECRET);
            mockMvc.perform(get("/api/logement/ressources/99999")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isNotFound());
        }

        @Test
        void getBySlug_returnsGuide() throws Exception {
            String token = JwtTestTokens.bearerTokenForEmail("etudiant@welhome.test", SECRET);
            mockMvc.perform(get("/api/logement/ressources/by-slug/aides-personnelles-au-logement-apl")
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.slug").value("aides-personnelles-au-logement-apl"))
                    .andExpect(jsonPath("$.contentJson").exists());
        }
    }
}
