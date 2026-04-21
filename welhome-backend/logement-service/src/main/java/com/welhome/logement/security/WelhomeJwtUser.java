package com.welhome.logement.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * Principal issu du JWT auth-service (stateless, sans base locale).
 */
public final class WelhomeJwtUser implements UserDetails {

    private final String email;
    private final String villeNom;

    public WelhomeJwtUser(String email, String villeNom) {
        this.email = email;
        this.villeNom = villeNom;
    }

    public Optional<String> getVilleNom() {
        return Optional.ofNullable(villeNom).map(String::trim).filter(s -> !s.isEmpty());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    @Override
    public String getPassword() {
        return "";
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
