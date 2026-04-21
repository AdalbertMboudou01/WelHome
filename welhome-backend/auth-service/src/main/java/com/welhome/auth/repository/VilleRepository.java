package com.welhome.auth.repository;

import com.welhome.auth.entity.Ville;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface VilleRepository extends JpaRepository<Ville, Long> {

    /** Communes dont le libellé commence par {@code q} (insensible à la casse). */
    @Query(
            "SELECT v FROM Ville v WHERE LOWER(v.nom) LIKE LOWER(CONCAT(:q, '%')) ORDER BY v.nom ASC"
    )
    List<Ville> searchByNomPrefix(@Param("q") String q, Pageable pageable);
}
