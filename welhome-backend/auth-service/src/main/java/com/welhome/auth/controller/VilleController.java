package com.welhome.auth.controller;

import com.welhome.auth.dto.VilleOptionResponse;
import com.welhome.auth.entity.Ville;
import com.welhome.auth.repository.VilleRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/auth/villes")
public class VilleController {

    private static final int MAX_RESULTS = 50;

    private final VilleRepository villeRepository;

    public VilleController(VilleRepository villeRepository) {
        this.villeRepository = villeRepository;
    }

    /**
     * Recherche de communes pour le formulaire d'inscription (autocomplétion).
     * Les résultats sont ceux dont le nom commence par {@code q} (recherche par préfixe).
     * Paramètre {@code q} : au moins 2 caractères pour retourner des résultats.
     */
    @GetMapping("/search")
    public List<VilleOptionResponse> search(@RequestParam(name = "q", required = false) String q) {
        if (q == null || q.isBlank()) {
            return List.of();
        }
        String term = q.trim();
        if (term.length() < 2) {
            return List.of();
        }
        if (term.length() > 120) {
            throw new IllegalArgumentException("La recherche ne peut pas dépasser 120 caractères");
        }
        List<Ville> found = villeRepository.searchByNomPrefix(term, PageRequest.of(0, MAX_RESULTS));
        return found.stream()
                .map(v -> new VilleOptionResponse(v.getId(), v.getNom(), v.getCodeInsee()))
                .toList();
    }
}
