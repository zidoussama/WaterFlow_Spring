package com.example.demo.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.Models.PlanDistribution;

public interface PlanDistributionRepository extends JpaRepository<PlanDistribution, Long> {
	List<PlanDistribution> findByRegionId(Long regionId);
	List<PlanDistribution> findByReservoirId(Long reservoirId);
	
	PlanDistribution findBydatePlanifiee(LocalDateTime datePlanifiee);
	List<PlanDistribution> findByRegionIdAndReservoirId(Long regionId, Long reservoirId);
}
