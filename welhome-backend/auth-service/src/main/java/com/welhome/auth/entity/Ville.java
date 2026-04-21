package com.welhome.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(
        name = "ville",
        indexes = @Index(name = "idx_ville_nom", columnList = "nom")
)
public class Ville {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Code INSEE à 5 caractères (métropole et outre-mer). */
    @Column(name = "code_insee", nullable = false, length = 5, unique = true)
    private String codeInsee;

    @Column(nullable = false, length = 255)
    private String nom;

    public Long getId() {
        return id;
    }

    public String getCodeInsee() {
        return codeInsee;
    }

    public void setCodeInsee(String codeInsee) {
        this.codeInsee = codeInsee;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }
}
