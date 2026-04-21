package com.welhome.auth.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.welhome.auth.entity.Ville;
import com.welhome.auth.repository.VilleRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Importe les communes françaises (type « commune-actuelle ») depuis {@code data/communes-france.json}.
 * Le fichier de test (plus petit) remplace celui du main sur le classpath pendant les tests Maven.
 */
@Component
@Order(0)
public class VilleDataLoader implements ApplicationRunner {

    private static final int BATCH = 400;

    private final VilleRepository villeRepository;
    private final ObjectMapper objectMapper;

    public VilleDataLoader(VilleRepository villeRepository, ObjectMapper objectMapper) {
        this.villeRepository = villeRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (villeRepository.count() > 0) {
            return;
        }
        try (InputStream in = getClass().getClassLoader().getResourceAsStream("data/communes-france.json")) {
            if (in == null) {
                throw new IllegalStateException("Fichier data/communes-france.json introuvable sur le classpath");
            }
            List<Map<String, String>> rows = objectMapper.readValue(in, new TypeReference<>() {});
            List<Ville> batch = new ArrayList<>(BATCH);
            for (Map<String, String> row : rows) {
                String code = row.get("code");
                String nom = row.get("nom");
                if (code == null || nom == null || code.isBlank() || nom.isBlank()) {
                    continue;
                }
                Ville v = new Ville();
                v.setCodeInsee(code);
                v.setNom(nom);
                batch.add(v);
                if (batch.size() >= BATCH) {
                    villeRepository.saveAll(batch);
                    batch.clear();
                }
            }
            if (!batch.isEmpty()) {
                villeRepository.saveAll(batch);
            }
        } catch (Exception e) {
            throw new IllegalStateException("Impossible de charger les communes", e);
        }
    }
}
