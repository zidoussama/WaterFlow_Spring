package com.example.demo.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Models.Region;

public interface RegionRepository extends JpaRepository<Region, Long> {
	Optional<Region> findByNom(String nom);
	Region findBysuperficieAgricole(Double superficieAgricole);
	
	
	
}
