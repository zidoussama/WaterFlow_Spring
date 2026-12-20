package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Models.Region;

public interface RegionRepository extends JpaRepository<Region, Long> {
	Region findByNom(String nom);
	Region findBysuperficieAgricole(Double superficieAgricole);
	
	
	
}
