package com.example.demo.Repository;

import java.math.BigInteger;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.Models.PlanDistribution;
import com.example.demo.Models.Status;

public interface PlanDistributionRepository extends JpaRepository<PlanDistribution, Long> {
	List<PlanDistribution> findByRegionId(Long regionId);
	List<PlanDistribution> findByReservoirId(Long reservoirId);
	
	Optional<PlanDistribution> findBydatePlanifiee(LocalDateTime datePlanifiee);
	List<PlanDistribution> findByRegionIdAndReservoirId(Long regionId, Long reservoirId);
	List<PlanDistribution> findByStatus(Status status);
	
	List<PlanDistribution> findByReservoirIdAndStatus(Long reservoirId, Status status);
	
	List<PlanDistribution> findByDatePlanifieeBeforeAndStatusIn(LocalDateTime date,List<Status> statuses);
	
	
}
