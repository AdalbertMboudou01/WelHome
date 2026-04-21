<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Domaine unique : jobs étudiants — suppression du référentiel contract_type et de la colonne contract_type.
 */
final class Version20260412130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Supprime contract_type, contract_type_id et la colonne texte contract_type sur job_offer';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE job_offer DROP CONSTRAINT IF EXISTS fk_job_offer_contract_type');
        $this->addSql('DROP INDEX IF EXISTS idx_job_offer_contract_type_id');
        $this->addSql('ALTER TABLE job_offer DROP COLUMN IF EXISTS contract_type_id');
        $this->addSql('DROP TABLE IF EXISTS contract_type');
        $this->addSql('ALTER TABLE job_offer DROP COLUMN IF EXISTS contract_type');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE job_offer ADD contract_type VARCHAR(32) NOT NULL DEFAULT \'etudiant\'');
        $this->addSql('ALTER TABLE job_offer ALTER COLUMN contract_type DROP DEFAULT');
        $this->addSql('CREATE TABLE contract_type (id SERIAL NOT NULL, code VARCHAR(32) NOT NULL, label VARCHAR(120) NOT NULL, PRIMARY KEY(id))');
        $this->addSql('CREATE UNIQUE INDEX uq_contract_type_code ON contract_type (code)');
        $this->addSql('ALTER TABLE job_offer ADD contract_type_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE job_offer ADD CONSTRAINT fk_job_offer_contract_type FOREIGN KEY (contract_type_id) REFERENCES contract_type (id) ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('CREATE INDEX idx_job_offer_contract_type_id ON job_offer (contract_type_id)');
    }
}
