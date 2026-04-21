package com.welhome.logement.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.welhome.logement.entity.HousingGuide;
import com.welhome.logement.repository.HousingGuideRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class HousingDataBootstrap implements ApplicationRunner {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final HousingGuideRepository repository;

    public HousingDataBootstrap(HousingGuideRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (repository.count() > 0) {
            return;
        }
        ObjectNode aplContent = MAPPER.createObjectNode();
        aplContent.put("version", 1);
        ArrayNode steps = aplContent.putArray("steps");
        ObjectNode s1 = steps.addObject();
        s1.put("title", "Vérifier l’éligibilité");
        s1.put("body", "Utilisez les simulateurs officiels pour estimer vos droits.");
        ObjectNode s2 = steps.addObject();
        s2.put("title", "Constituer le dossier");
        s2.put("body", "Pièces d’identité, justificatifs de ressources, bail ou attestation d’hébergement selon le cas.");

        repository.save(guide(
                "aides-personnelles-au-logement-apl",
                "Aides personnelles au logement (APL)",
                "Vue d’ensemble des aides au logement ; les montants et conditions dépendent de votre situation. "
                        + "Consultez toujours les simulateurs et pages officiels à jour.",
                "Service-Public.fr",
                "https://www.service-public.fr/particuliers/vosdroits/F10009",
                "APL",
                aplContent
        ));
        repository.save(guide(
                "visale-caution-locative-etudiante",
                "Visale : caution locative étudiante",
                "Dispositif de garantie locative pour faciliter l’accès au logement ; conditions d’éligibilité sur le site officiel.",
                "Action Logement",
                "https://www.visale.fr/",
                "GARANT",
                null
        ));
        repository.save(guide(
                "logement-etudiant-crous-residences",
                "Logement étudiant (CROUS, résidences…)",
                "Informations sur les demandes de logement étudiant et les résidences universitaires selon votre académie.",
                "Messervices.etudiant.gouv.fr",
                "https://www.messervices.etudiant.gouv.fr/",
                "LOGEMENT_ETUDIANT",
                null
        ));
    }

    private static HousingGuide guide(
            String slug,
            String title,
            String summary,
            String sourceName,
            String sourceUrl,
            String category,
            ObjectNode contentJson
    ) {
        HousingGuide g = new HousingGuide();
        g.setSlug(slug);
        g.setTitle(title);
        g.setSummary(summary);
        g.setSourceName(sourceName);
        g.setSourceUrl(sourceUrl);
        g.setCategory(category);
        g.setContentJson(contentJson);
        return g;
    }
}
