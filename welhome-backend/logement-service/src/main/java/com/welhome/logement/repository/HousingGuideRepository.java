package com.welhome.logement.repository;

import com.welhome.logement.entity.HousingGuide;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HousingGuideRepository extends JpaRepository<HousingGuide, Long> {

    List<HousingGuide> findAllByOrderByIdAsc();

    @Query(
            "SELECT h FROM HousingGuide h WHERE h.villeCible IS NULL OR TRIM(h.villeCible) = '' "
                    + "OR LOWER(TRIM(h.villeCible)) = LOWER(TRIM(:ville)) ORDER BY h.id ASC"
    )
    List<HousingGuide> findAllVisibleForVille(@Param("ville") String ville);

    Optional<HousingGuide> findBySlug(String slug);
}
