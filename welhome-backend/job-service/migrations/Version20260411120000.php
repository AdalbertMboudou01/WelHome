<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Référentiel contract_type + colonnes slug / application_url / FK sur job_offer.
 */
final class Version20260411120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'contract_type, enrichissement job_offer (slug, application_url, contract_type_id)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE contract_type (id SERIAL NOT NULL, code VARCHAR(32) NOT NULL, label VARCHAR(120) NOT NULL, PRIMARY KEY(id))');
        $this->addSql('CREATE UNIQUE INDEX uq_contract_type_code ON contract_type (code)');
        $this->addSql('ALTER TABLE job_offer ADD slug VARCHAR(160) DEFAULT NULL');
        $this->addSql('ALTER TABLE job_offer ADD application_url VARCHAR(512) DEFAULT NULL');
        $this->addSql('ALTER TABLE job_offer ADD contract_type_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE job_offer ADD CONSTRAINT fk_job_offer_contract_type FOREIGN KEY (contract_type_id) REFERENCES contract_type (id) ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('CREATE INDEX idx_job_offer_contract_type_id ON job_offer (contract_type_id)');
        $this->addSql('CREATE UNIQUE INDEX uq_job_offer_slug ON job_offer (slug)');
    }

    public function postUp(Schema $schema): void
    {
        $rows = [
            ['cdd', 'CDD'],
            ['cdi', 'CDI'],
            ['stage', 'Stage'],
            ['interim', 'Intérim'],
            ['alternance', 'Alternance'],
        ];
        foreach ($rows as [$code, $label]) {
            $this->connection->insert('contract_type', ['code' => $code, 'label' => $label]);
        }

        // Ne pas utiliser addSql() ici : après up(), la migration est déjà « frozen » (Doctrine 3+).
        $this->connection->executeStatement(
            'UPDATE job_offer o SET contract_type_id = ct.id FROM contract_type ct WHERE LOWER(TRIM(o.contract_type)) = ct.code'
        );
        $this->connection->executeStatement(
            "UPDATE job_offer SET slug = 'hote-hotesse-accueil-temps-partiel-lyon' WHERE title LIKE 'Hôte / hôtesse%'"
        );
        $this->connection->executeStatement(
            "UPDATE job_offer SET slug = 'animateur-petite-enfance-mercredis-grenoble' WHERE title LIKE 'Animateur petite enfance%'"
        );
        $this->connection->executeStatement(
            "UPDATE job_offer SET slug = 'assistant-administratif-alternance-paris' WHERE title LIKE 'Assistant administratif%'"
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE job_offer DROP CONSTRAINT fk_job_offer_contract_type');
        $this->addSql('DROP INDEX uq_job_offer_slug');
        $this->addSql('DROP INDEX idx_job_offer_contract_type_id');
        $this->addSql('ALTER TABLE job_offer DROP slug');
        $this->addSql('ALTER TABLE job_offer DROP application_url');
        $this->addSql('ALTER TABLE job_offer DROP contract_type_id');
        $this->addSql('DROP TABLE contract_type');
    }
}
