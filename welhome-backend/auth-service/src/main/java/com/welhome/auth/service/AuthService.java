package com.welhome.auth.service;

import com.welhome.auth.dto.AuthResponse;
import com.welhome.auth.dto.LoginRequest;
import com.welhome.auth.dto.PreferencesResponse;
import com.welhome.auth.dto.ProfileResponse;
import com.welhome.auth.dto.RegisterRequest;
import com.welhome.auth.dto.UpdatePreferencesRequest;
import com.welhome.auth.dto.UpdateProfileRequest;
import com.welhome.auth.dto.UserResponse;
import com.welhome.auth.dto.VilleOptionResponse;
import com.welhome.auth.entity.User;
import com.welhome.auth.entity.UserPreferences;
import com.welhome.auth.entity.UserProfile;
import com.welhome.auth.entity.Ville;
import com.welhome.auth.exception.EmailAlreadyUsedException;
import com.welhome.auth.exception.InvalidVilleException;
import com.welhome.auth.repository.UserPreferencesRepository;
import com.welhome.auth.repository.UserProfileRepository;
import com.welhome.auth.repository.UserRepository;
import com.welhome.auth.repository.VilleRepository;
import com.welhome.auth.security.JwtProperties;
import com.welhome.auth.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final VilleRepository villeRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserPreferencesRepository userPreferencesRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final JwtProperties jwtProperties;

    public AuthService(
            UserRepository userRepository,
            VilleRepository villeRepository,
            UserProfileRepository userProfileRepository,
            UserPreferencesRepository userPreferencesRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            JwtProperties jwtProperties
    ) {
        this.userRepository = userRepository;
        this.villeRepository = villeRepository;
        this.userProfileRepository = userProfileRepository;
        this.userPreferencesRepository = userPreferencesRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.jwtProperties = jwtProperties;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new EmailAlreadyUsedException("Cette adresse e-mail est déjà utilisée");
        }
        Ville ville = villeRepository
                .findById(request.villeId())
                .orElseThrow(() -> new InvalidVilleException("Commune inconnue ou identifiant invalide"));
        User user = new User();
        user.setEmail(request.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setVille(ville);
        userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        userProfileRepository.save(profile);

        UserPreferences prefs = new UserPreferences();
        prefs.setUser(user);
        userPreferencesRepository.save(prefs);

        String token = jwtService.generateToken(user);
        return AuthResponse.of(token, jwtProperties.getExpirationMs());
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(),
                        request.password()
                )
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
        User user = (User) auth.getPrincipal();
        String token = jwtService.generateToken(user);
        return AuthResponse.of(token, jwtProperties.getExpirationMs());
    }

    public UserResponse currentUser() {
        User user = currentUserEntity();
        return toUserResponse(user);
    }

    private UserResponse toUserResponse(User user) {
        Ville v = user.getVille();
        VilleOptionResponse villeDto = new VilleOptionResponse(v.getId(), v.getNom(), v.getCodeInsee());
        return new UserResponse(user.getId(), user.getEmail(), user.getCreatedAt(), villeDto);
    }

    @Transactional
    public ProfileResponse getProfile() {
        User user = currentUserEntity();
        UserProfile p = getOrCreateProfile(user);
        return new ProfileResponse(p.getFirstName(), p.getLastName(), p.getLocale());
    }

    @Transactional
    public ProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = currentUserEntity();
        UserProfile p = getOrCreateProfile(user);
        if (request.firstName() != null) {
            p.setFirstName(request.firstName().trim());
        }
        if (request.lastName() != null) {
            p.setLastName(request.lastName().trim());
        }
        if (request.locale() != null && !request.locale().isBlank()) {
            p.setLocale(request.locale().trim().toLowerCase());
        }
        p.setUpdatedAt(Instant.now());
        userProfileRepository.save(p);
        return new ProfileResponse(p.getFirstName(), p.getLastName(), p.getLocale());
    }

    @Transactional
    public PreferencesResponse getPreferences() {
        User user = currentUserEntity();
        UserPreferences prefs = getOrCreatePreferences(user);
        return new PreferencesResponse(
                prefs.isNotifyEmail(),
                prefs.isNotifyUpdates(),
                prefs.isNotifyWeeklyTips()
        );
    }

    @Transactional
    public PreferencesResponse updatePreferences(UpdatePreferencesRequest request) {
        User user = currentUserEntity();
        UserPreferences prefs = getOrCreatePreferences(user);
        if (request.notifyEmail() != null) {
            prefs.setNotifyEmail(request.notifyEmail());
        }
        if (request.notifyUpdates() != null) {
            prefs.setNotifyUpdates(request.notifyUpdates());
        }
        if (request.notifyWeeklyTips() != null) {
            prefs.setNotifyWeeklyTips(request.notifyWeeklyTips());
        }
        prefs.setUpdatedAt(Instant.now());
        userPreferencesRepository.save(prefs);
        return new PreferencesResponse(
                prefs.isNotifyEmail(),
                prefs.isNotifyUpdates(),
                prefs.isNotifyWeeklyTips()
        );
    }

    private User currentUserEntity() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return (User) authentication.getPrincipal();
    }

    private UserProfile getOrCreateProfile(User user) {
        return userProfileRepository.findByUser_Id(user.getId()).orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setUser(user);
            return userProfileRepository.save(p);
        });
    }

    private UserPreferences getOrCreatePreferences(User user) {
        return userPreferencesRepository.findByUser_Id(user.getId()).orElseGet(() -> {
            UserPreferences prefs = new UserPreferences();
            prefs.setUser(user);
            return userPreferencesRepository.save(prefs);
        });
    }
}
