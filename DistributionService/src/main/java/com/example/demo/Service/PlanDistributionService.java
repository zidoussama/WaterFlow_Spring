package com.example.demo.Service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Models.PlanDistribution;
import com.example.demo.Repository.PlanDistributionRepository;

@Service
public class PlanDistributionService {

	@Autowired
	private PlanDistributionRepository planDistributionRepository;

	
	public List<PlanDistribution> getPlanDistributionByRegionId(Long regionId) {
		return planDistributionRepository.findByRegionId(regionId);
	}
	public List<PlanDistribution> getPlanDistributionByReservoirId(Long reservoirId) {
		return planDistributionRepository.findByReservoirId(reservoirId);
	}
	public PlanDistribution getPlanDistributionByDatePlanifiee(LocalDateTime datePlanifiee) {
		return planDistributionRepository.findBydatePlanifiee(datePlanifiee);
	}
	public ResponseEntity<String> savePlanDistribution(PlanDistribution planDistribution) {
		planDistributionRepository.save(planDistribution);
		return ResponseEntity.ok("PlanDistribution saved successfully");
	}
	public ResponseEntity<String> deletePlanDistribution(Long id) {
		planDistributionRepository.findById(id).ifPresentOrElse(
				c->{
					planDistributionRepository.deleteById(id);
				}, 
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND,"PlanDistribution not found");
				}
				);
		return ResponseEntity.ok("PlanDistribution deleted successfully");
	}
	public ResponseEntity<String> updatePlanDistribution(Long id, PlanDistribution planDistribution) {
		planDistributionRepository.findById(id).ifPresentOrElse(
				c->{
					c.setRegion(planDistribution.getRegion());
					c.setReservoirId(planDistribution.getReservoirId());
					c.setDatePlanifiee(planDistribution.getDatePlanifiee());
					c.setVolumeAttribue(planDistribution.getVolumeAttribue());
					planDistributionRepository.save(c);
				}, 
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND,"PlanDistribution not found");
				}
				);
		return ResponseEntity.ok("PlanDistribution updated successfully");
	}
	public PlanDistribution getPlanDistributionById(Long id) {
		return planDistributionRepository.findById(id).get();
	}
	
	public List<PlanDistribution> getAllPlanDistributions() {
		return planDistributionRepository.findAll();
	}
	
	public List<PlanDistribution> getPlanDistributionByRegionIdAndReservoirId(Long regionId, Long reservoirId) {
		return planDistributionRepository.findByRegionIdAndReservoirId(regionId, reservoirId);
	}
}
