package com.welhome.logement.entity;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "housing_guide")
public class HousingGuide {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String summary;

    /** Ex. site officiel (étiquette lisible) */
    @Column(nullable = false, length = 120)
    private String sourceName;

    @Column(nullable = false, length = 512)
    private String sourceUrl;

    /** Ex. APL, GARANT, LOGEMENT_ETUDIANT */
    @Column(nullable = false, length = 64)
    private String category;

    @Column(length = 200, unique = true)
    private String slug;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "content_json")
    private JsonNode contentJson;

    /** Si renseigné, la fiche n'est proposée que pour cette commune (sinon visible partout en France). */
    @Column(name = "ville_cible", length = 255)
    private String villeCible;

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getSourceName() {
        return sourceName;
    }

    public void setSourceName(String sourceName) {
        this.sourceName = sourceName;
    }

    public String getSourceUrl() {
        return sourceUrl;
    }

    public void setSourceUrl(String sourceUrl) {
        this.sourceUrl = sourceUrl;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public JsonNode getContentJson() {
        return contentJson;
    }

    public void setContentJson(JsonNode contentJson) {
        this.contentJson = contentJson;
    }

    public String getVilleCible() {
        return villeCible;
    }

    public void setVilleCible(String villeCible) {
        this.villeCible = villeCible;
    }
}
