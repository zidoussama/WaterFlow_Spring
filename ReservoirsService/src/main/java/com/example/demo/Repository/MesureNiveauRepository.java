package com.example.demo.Repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Models.MesureNiveau;

public interface MesureNiveauRepository extends JpaRepository<MesureNiveau, Long> {
	// Full history of a reservoir, newest first
    List<MesureNiveau> findByReservoirIdOrderByDateMesureDesc(Long reservoirId);

    // Same history with the optional from / to filters
    List<MesureNiveau> findByReservoirIdAndDateMesureBetweenOrderByDateMesureDesc(Long reservoirId, LocalDateTime from, LocalDateTime to);

    // Paginated version, useful when a reservoir has thousands of measures
    Page<MesureNiveau> findByReservoirId(Long reservoirId, Pageable pageable);

    long countByReservoirId(Long reservoirId);

}
