package com.welhome.logement.controller;

import com.welhome.logement.dto.HousingGuideResponse;
import com.welhome.logement.entity.HousingGuide;
import com.welhome.logement.repository.HousingGuideRepository;
import com.welhome.logement.security.WelhomeJwtUser;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/logement/ressources")
public class HousingGuideController {

    private final HousingGuideRepository repository;

    public HousingGuideController(HousingGuideRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public List<HousingGuideResponse> list() {
        Optional<String> ville = currentVilleNom();
        List<HousingGuide> rows = ville.isEmpty()
                ? repository.findAllByOrderByIdAsc()
                : repository.findAllVisibleForVille(ville.get());
        return rows.stream().map(this::toDto).toList();
    }

    @GetMapping("/by-slug/{slug}")
    @PreAuthorize("hasRole('USER')")
    public HousingGuideResponse getBySlug(@PathVariable String slug) {
        HousingGuide g = repository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable"));
        if (!isGuideVisibleForUser(g)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable");
        }
        return toDto(g);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public HousingGuideResponse get(@PathVariable Long id) {
        HousingGuide g = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable"));
        if (!isGuideVisibleForUser(g)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable");
        }
        return toDto(g);
    }

    private Optional<String> currentVilleNom() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a != null && a.getPrincipal() instanceof WelhomeJwtUser u) {
            return u.getVilleNom();
        }
        return Optional.empty();
    }

    /**
     * Fiches nationales (sans ville cible) : toujours visibles.
     * Fiches ciblées : visibles si le JWT contient la même commune ; jetons sans claim {@code villeNom}
     * conservent l'accès (comportement historique).
     */
    private boolean isGuideVisibleForUser(HousingGuide g) {
        String cible = g.getVilleCible();
        if (cible == null || cible.isBlank()) {
            return true;
        }
        Optional<String> userVille = currentVilleNom();
        if (userVille.isEmpty()) {
            return true;
        }
        return cible.trim().equalsIgnoreCase(userVille.get().trim());
    }

    private HousingGuideResponse toDto(HousingGuide g) {
        return new HousingGuideResponse(
                g.getId(),
                g.getTitle(),
                g.getSummary(),
                g.getSourceName(),
                g.getSourceUrl(),
                g.getCategory(),
                g.getSlug(),
                g.getContentJson()
        );
    }
}
