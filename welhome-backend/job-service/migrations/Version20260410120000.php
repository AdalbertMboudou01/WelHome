<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\DBAL\Types\Types;
use Doctrine\Migrations\AbstractMigration;

final class Version20260410120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Table job_offer et données de démonstration (emploi étudiant)';
    }

    public function up(Schema $schema): void
    {
        $t = $schema->createTable('job_offer');
        $t->addColumn('id', Types::INTEGER, ['autoincrement' => true, 'notnull' => true]);
        $t->setPrimaryKey(['id']);
        $t->addColumn('title', Types::STRING, ['length' => 255, 'notnull' => true]);
        $t->addColumn('description', Types::TEXT, ['notnull' => false]);
        $t->addColumn('city', Types::STRING, ['length' => 120, 'notnull' => true]);
        $t->addColumn('contract_type', Types::STRING, ['length' => 32, 'notnull' => true]);
        $t->addColumn('employer_name', Types::STRING, ['length' => 255, 'notnull' => true]);
        $t->addColumn('weekly_hours', Types::INTEGER, ['notnull' => false]);
        $t->addColumn('active', Types::BOOLEAN, ['notnull' => true]);
        $t->addColumn('created_at', Types::DATETIME_IMMUTABLE, ['notnull' => true]);
    }

    public function postUp(Schema $schema): void
    {
        $now = (new \DateTimeImmutable())->format('Y-m-d H:i:s');
        $row = static fn (array $data) => array_merge($data, [
            'active' => true,
            'created_at' => $now,
        ]);
        $this->connection->insert('job_offer', $row([
            'title' => 'Hôte / hôtesse d\'accueil (temps partiel)',
            'description' => 'Accueil du public, orientation, gestion légère des files d\'attente.',
            'city' => 'Lyon',
            'contract_type' => 'cdd',
            'employer_name' => 'Centre culturel municipal',
            'weekly_hours' => 12,
        ]));
        $this->connection->insert('job_offer', $row([
            'title' => 'Animateur petite enfance (mercredis)',
            'description' => 'Encadrement d\'enfants 3-10 ans, jeux et ateliers.',
            'city' => 'Grenoble',
            'contract_type' => 'interim',
            'employer_name' => 'Association familiale',
            'weekly_hours' => 8,
        ]));
        $this->connection->insert('job_offer', $row([
            'title' => 'Assistant administratif (alternance possible)',
            'description' => 'Saisie, classement, relation étudiants / partenaires.',
            'city' => 'Paris',
            'contract_type' => 'stage',
            'employer_name' => 'Service scolarité (exemple)',
            'weekly_hours' => 20,
        ]));
    }

    public function down(Schema $schema): void
    {
        $schema->dropTable('job_offer');
    }
}
