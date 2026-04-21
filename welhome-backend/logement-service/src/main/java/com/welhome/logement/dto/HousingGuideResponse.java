package com.welhome.logement.dto;

import com.fasterxml.jackson.databind.JsonNode;

public record HousingGuideResponse(
        Long id,
        String title,
        String summary,
        String sourceName,
        String sourceUrl,
        String category,
        String slug,
        JsonNode contentJson
) {}
