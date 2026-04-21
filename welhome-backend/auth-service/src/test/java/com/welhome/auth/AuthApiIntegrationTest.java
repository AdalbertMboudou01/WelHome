package com.welhome.auth;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private static String uniqueEmail() {
        return "u-" + UUID.randomUUID() + "@welhome.test";
    }

    private static String jsonRegister(String email, String password) {
        return """
                {"email":"%s","password":"%s","villeId":1}
                """.formatted(email, password);
    }

    private static String jsonLogin(String email, String password) {
        return jsonRegister(email, password);
    }

    @Nested
    @DisplayName("POST /api/auth/register")
    class Register {

        @Test
        void returns201_andBearerToken() throws Exception {
            String email = uniqueEmail();
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, "motdepasse12")))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.tokenType").value("Bearer"))
                    .andExpect(jsonPath("$.expiresInMs").value(86_400_000))
                    .andExpect(jsonPath("$.accessToken").isNotEmpty());
        }

        @Test
        void duplicateEmail_returns409() throws Exception {
            String email = uniqueEmail();
            String body = jsonRegister(email, "motdepasse12");
            mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isCreated());
            mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.title").value("Conflit"))
                    .andExpect(jsonPath("$.status").value(409));
        }

        @Test
        void invalidPassword_tooShort_returns400() throws Exception {
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(uniqueEmail(), "court")))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.title").value("Requête invalide"))
                    .andExpect(jsonPath("$.status").value(400));
        }

        @Test
        void invalidEmail_returns400() throws Exception {
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister("pas-un-email", "motdepasse12")))
                    .andExpect(status().isBadRequest());
        }

        @Test
        void unknownVilleId_returns400() throws Exception {
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"email":"%s","password":"motdepasse12","villeId":99999999}
                                    """.formatted(uniqueEmail())))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.title").value("Commune invalide"));
        }
    }

    @Nested
    @DisplayName("GET /api/auth/villes/search")
    class VillesSearch {

        @Test
        void withoutAuth_returnsMatches() throws Exception {
            mockMvc.perform(get("/api/auth/villes/search").param("q", "Lyon"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].nom").value("Lyon"))
                    .andExpect(jsonPath("$[0].codeInsee").value("69123"));
        }

        @Test
        void prefixTwoLetters_findsLyon() throws Exception {
            mockMvc.perform(get("/api/auth/villes/search").param("q", "Ly"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].nom").value("Lyon"));
        }

        @Test
        void shortQuery_returnsEmptyArray() throws Exception {
            mockMvc.perform(get("/api/auth/villes/search").param("q", "L"))
                    .andExpect(status().isOk())
                    .andExpect(content().json("[]"));
        }
    }

    @Nested
    @DisplayName("POST /api/auth/login")
    class Login {

        @Test
        void validCredentials_return200_andToken() throws Exception {
            String email = uniqueEmail();
            String password = "SecretMot12";
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, password)))
                    .andExpect(status().isCreated());

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonLogin(email, password)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.accessToken").isNotEmpty());
        }

        @Test
        void wrongPassword_returns401() throws Exception {
            String email = uniqueEmail();
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, "bonMotdepasse1")))
                    .andExpect(status().isCreated());

            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonLogin(email, "mauvaisMotdepasse1")))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.detail").value("Identifiants invalides"));
        }
    }

    @Nested
    @DisplayName("GET /api/auth/me")
    class Me {

        @Test
        void withValidToken_returnsUser() throws Exception {
            String email = uniqueEmail();
            String password = "ValidePass12";
            String response = mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, password)))
                    .andExpect(status().isCreated())
                    .andReturn()
                    .getResponse()
                    .getContentAsString();

            String token = JsonPath.read(response, "$.accessToken");

            mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.email").value(email))
                    .andExpect(jsonPath("$.id").isNumber())
                    .andExpect(jsonPath("$.ville.id").value(1))
                    .andExpect(jsonPath("$.ville.nom").value("Lyon"));
        }

        @Test
        void withoutToken_returns401() throws Exception {
            mockMvc.perform(get("/api/auth/me"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(content().string(containsString("Authentification requise")));
        }

        @Test
        void withMalformedToken_returns401() throws Exception {
            mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer not.a.jwt"))
                    .andExpect(status().isUnauthorized());
        }
    }

    @Nested
    @DisplayName("GET /api/auth/profile et préférences")
    class ProfileAndPreferences {

        @Test
        void afterRegister_profileAndPreferencesReturnDefaults() throws Exception {
            String email = uniqueEmail();
            String password = "ValidePass12";
            String response = mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, password)))
                    .andExpect(status().isCreated())
                    .andReturn()
                    .getResponse()
                    .getContentAsString();

            String token = JsonPath.read(response, "$.accessToken");

            mockMvc.perform(get("/api/auth/profile").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.locale").value("fr"));

            mockMvc.perform(get("/api/auth/preferences").header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.notifyEmail").value(true))
                    .andExpect(jsonPath("$.notifyUpdates").value(true))
                    .andExpect(jsonPath("$.notifyWeeklyTips").value(false));
        }

        @Test
        void putProfile_updatesLocale() throws Exception {
            String email = uniqueEmail();
            String password = "ValidePass12";
            String response = mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(jsonRegister(email, password)))
                    .andExpect(status().isCreated())
                    .andReturn()
                    .getResponse()
                    .getContentAsString();

            String token = JsonPath.read(response, "$.accessToken");

            mockMvc.perform(put("/api/auth/profile")
                            .header("Authorization", "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"firstName\":\"Jean\",\"lastName\":\"Test\",\"locale\":\"en\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.firstName").value("Jean"))
                    .andExpect(jsonPath("$.lastName").value("Test"))
                    .andExpect(jsonPath("$.locale").value("en"));
        }
    }

    @Nested
    @DisplayName("Actuator")
    class ActuatorHealth {

        @Test
        void healthIsUp_withoutAuth() throws Exception {
            mockMvc.perform(get("/actuator/health"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("UP"));
        }
    }
}
