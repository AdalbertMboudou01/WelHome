package com.welhome.auth.controller;

import com.welhome.auth.dto.AuthResponse;
import com.welhome.auth.dto.LoginRequest;
import com.welhome.auth.dto.PreferencesResponse;
import com.welhome.auth.dto.ProfileResponse;
import com.welhome.auth.dto.RegisterRequest;
import com.welhome.auth.dto.UpdatePreferencesRequest;
import com.welhome.auth.dto.UpdateProfileRequest;
import com.welhome.auth.dto.UserResponse;
import com.welhome.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me() {
        return authService.currentUser();
    }

    @GetMapping("/profile")
    public ProfileResponse getProfile() {
        return authService.getProfile();
    }

    @PutMapping("/profile")
    public ProfileResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return authService.updateProfile(request);
    }

    @GetMapping("/preferences")
    public PreferencesResponse getPreferences() {
        return authService.getPreferences();
    }

    @PutMapping("/preferences")
    public PreferencesResponse updatePreferences(@Valid @RequestBody UpdatePreferencesRequest request) {
        return authService.updatePreferences(request);
    }
}
