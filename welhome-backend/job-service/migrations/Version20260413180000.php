<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Données de démo : 6 offres jobs étudiants × Paris, Lyon, Grenoble (18 lignes).
 */
final class Version20260413180000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Seed démo : 18 offres jobs étudiants (6 par ville : Paris, Lyon, Grenoble)';
    }

    public function up(Schema $schema): void
    {
    }

    public function postUp(Schema $schema): void
    {
        // Jeu de démo cohérent : on repart de zéro sur les offres (anciennes lignes de test incluses).
        $this->connection->executeStatement('DELETE FROM job_offer');

        $now = (new \DateTimeImmutable())->format('Y-m-d H:i:s');

        $rows = [
            // Paris — 6
            ['Serveur / serveuse (soirs & week-end)', 'Service en salle, encaissement, mise en place — contrat étudiant.', 'Paris', 'Bistrot Saint-Michel', 18, 'demo-paris-serveur-soir', 'https://example.com/candidature/paris-serveur'],
            ['Vendeur en librairie (temps partiel)', 'Conseil clientèle, réception des livraisons, rangement rayon.', 'Paris', 'Librairie du Quartier Latin', 15, 'demo-paris-vendeur-librairie', 'https://example.com/candidature/paris-librairie'],
            ['Hôte / hôtesse d\'accueil événements', 'Accueil public sur salons et forums étudiants.', 'Paris', 'Paris Expo Services', 12, 'demo-paris-accueil-event', 'https://example.com/candidature/paris-accueil'],
            ['Cours particuliers collège / lycée', 'Maths ou français — à domicile ou visio, planning flexible.', 'Paris', 'Acadomia Paris', 10, 'demo-paris-cours-particuliers', 'https://example.com/candidature/paris-cours'],
            ['Chargé(e) de mise en rayon (supermarché)', 'Alimentaire frais, inventaires tôt matin ou week-end.', 'Paris', 'Carrefour City Paris', 20, 'demo-paris-rayon', 'https://example.com/candidature/paris-rayon'],
            ['Animateur petite enfance (mercredis)', 'Ateliers loisirs 3-10 ans, centre de loisirs municipal.', 'Paris', 'Mairie de Paris — Centres de loisirs', 8, 'demo-paris-anim-petite-enfance', 'https://example.com/candidature/paris-anim'],

            // Lyon — 6
            ['Serveur / serveuse brasserie (midi)', 'Service rapide, encaissement, aide cuisine.', 'Lyon', 'Brasserie des Terreaux', 16, 'demo-lyon-serveur-brasserie', 'https://example.com/candidature/lyon-brasserie'],
            ['Vendeur conseil sport (mi-temps)', 'Accueil, conseil chaussures et textile, réassort.', 'Lyon', 'Decathlon Lyon Confluence', 20, 'demo-lyon-vendeur-sport', 'https://example.com/candidature/lyon-sport'],
            ['Agent d\'accueil piscine / équipement sportif', 'Contrôle d\'accès, orientation usagers.', 'Lyon', 'Métropole de Lyon — équipements', 12, 'demo-lyon-accueil-piscine', 'https://example.com/candidature/lyon-piscine'],
            ['Tutorat informatique (Python / bureautique)', 'Accompagnement étudiants débutants, créneaux soir.', 'Lyon', 'Campus Numérique Lyon', 8, 'demo-lyon-tutorat-info', 'https://example.com/candidature/lyon-tuto'],
            ['Préparateur de commandes drive', 'Préparation sacs, contrôle qualité, relation client au retrait.', 'Lyon', 'Auchan Drive Lyon', 15, 'demo-lyon-drive', 'https://example.com/candidature/lyon-drive'],
            ['Intermittent événementiel (salons)', 'Installation stands, accueil, logistique légère.', 'Lyon', 'Eurexpo Lyon Partenaires', 14, 'demo-lyon-event', 'https://example.com/candidature/lyon-event'],

            // Grenoble — 6
            ['Barista (café étudiant / centre-ville)', 'Préparation boissons, encaissement, ambiance conviviale.', 'Grenoble', 'Columbus Café Grenoble', 15, 'demo-grenoble-barista', 'https://example.com/candidature/grenoble-barista'],
            ['Employé polyvalent restauration rapide', 'Caisse, préparation sandwichs, nettoyage fin de service.', 'Grenoble', 'Quick Grenoble Centre', 18, 'demo-grenoble-quick', 'https://example.com/candidature/grenoble-quick'],
            ['Animateur ski / station (saison hiver)', 'Accueil débutants, encadrement groupes (formation fournie).', 'Grenoble', 'École de ski Chamrousse', 24, 'demo-grenoble-ski', 'https://example.com/candidature/grenoble-ski'],
            ['Aide bibliothécaire (week-end)', 'Prêt-retour, rangement, orientation lecteurs.', 'Grenoble', 'Bibliothèque municipale de Grenoble', 10, 'demo-grenoble-biblio', 'https://example.com/candidature/grenoble-biblio'],
            ['Éducateur sportif (gymnase universitaire)', 'Encadrement séances fitness débutants, créneaux soir.', 'Grenoble', 'Université Grenoble Alpes — SUAPS', 10, 'demo-grenoble-suaps', 'https://example.com/candidature/grenoble-suaps'],
            ['Téléconseiller (plateforme étudiante)', 'Réponses mail / chat, orientation services campus.', 'Grenoble', 'Service scolarité UGA', 12, 'demo-grenoble-teleconseiller', 'https://example.com/candidature/grenoble-tel'],
        ];

        foreach ($rows as $r) {
            [$title, $desc, $city, $employer, $hours, $slug, $url] = $r;
            $this->connection->insert('job_offer', [
                'title' => $title,
                'description' => $desc,
                'city' => $city,
                'employer_name' => $employer,
                'weekly_hours' => $hours,
                'active' => true,
                'created_at' => $now,
                'slug' => $slug,
                'application_url' => $url,
            ]);
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql("DELETE FROM job_offer WHERE slug LIKE 'demo-%'");
        // Ne restaure pas les anciennes lignes supprimées dans postUp.
    }
}
