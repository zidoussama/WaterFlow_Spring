package com.example.demo.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Models.Reservoir;
import com.example.demo.Models.StatutReservoir;

public interface ReservoirReposiory extends JpaRepository<Reservoir, Long> {
	 Optional<Reservoir> findByNom(String nom);
	 List<Reservoir> findByStatut(StatutReservoir statut);
	 Integer countByStatut(StatutReservoir statut);
	 
}
