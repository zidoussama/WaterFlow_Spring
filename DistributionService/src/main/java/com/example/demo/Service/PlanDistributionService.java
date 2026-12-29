package com.example.demo.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.Dto.Reservoir;
import com.example.demo.Models.PlanDistribution;
import com.example.demo.Models.Status;
import com.example.demo.Repository.PlanDistributionRepository;
import com.example.demo.Repository.RegionRepository;
import com.example.demo.feign.ReservoirFeign;

@Service
public class PlanDistributionService {

	@Autowired
	private PlanDistributionRepository planDistributionRepository;
	@Autowired
	private RegionRepository regionRepository;
	@Autowired
	private ReservoirFeign reservoirFeign;
	
	public List<PlanDistribution> getPlanDistributionByRegionId(Long regionId) {
		return planDistributionRepository.findByRegionId(regionId);
	}
	public List<PlanDistribution> getPlanDistributionByReservoirId(Long reservoirId) {
		return planDistributionRepository.findByReservoirId(reservoirId);
	}
	public PlanDistribution getPlanDistributionByDatePlanifiee(LocalDateTime datePlanifiee) {
		return planDistributionRepository.findBydatePlanifiee(datePlanifiee).orElseThrow(
				() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
						"PlanDistribution not found"));
		
		
	}
	public ResponseEntity<String> savePlanDistribution(PlanDistribution planDistribution) {
		 regionRepository.findById(planDistribution.getRegion().getId())
		            .orElseThrow(() ->
		                new ResponseStatusException(HttpStatus.NOT_FOUND,"Region not found"));
		 Reservoir reservoir = reservoirFeign.getReservoirById(planDistribution.getReservoirId());
		 if (reservoir == null) {
			 throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Reservoir not found");
		 }
		 if ("CRITIQUE".equals(reservoir.getStatut())) {
	         throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Reservoir is in critical status");
	     }
		 
		 Double allocated =planDistributionRepository
			        .findByReservoirId(planDistribution.getReservoirId())
			        .stream()
			        .mapToDouble(PlanDistribution::getVolumeAttribue)
			        .sum();
		 
		 Double available =reservoir.getNiveauActuel() - allocated;
	        if (planDistribution.getVolumeAttribue() == null || planDistribution.getVolumeAttribue() <= 0 || available < 0 || planDistribution.getVolumeAttribue() > available) {
	            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Insufficient available water");
	        }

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
					c.setStatus(planDistribution.getStatus());
					planDistributionRepository.save(c);
				}, 
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND,"PlanDistribution not found");
				}
				);
		return ResponseEntity.ok("PlanDistribution updated successfully");
	}
	public PlanDistribution getPlanDistributionById(Long id) {
		return planDistributionRepository.findById(id).orElseThrow(
				() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
						"PlanDistribution not found"));
	}
	
	public List<PlanDistribution> getAllPlanDistributions() {
		List<PlanDistribution> planDistributions = planDistributionRepository.findAll();
		for (PlanDistribution plan : planDistributions) {
			Reservoir reservoir = reservoirFeign.getReservoirById(plan.getReservoirId());
			if (reservoir != null) {
				plan.setReservoir(reservoir);
			}
		}
		return planDistributions;
	}
	
	public List<PlanDistribution> getPlanDistributionByRegionIdAndReservoirId(Long regionId, Long reservoirId) {
		return planDistributionRepository.findByRegionIdAndReservoirId(regionId, reservoirId);
	}
	
	
	public ResponseEntity<Map<String, Object>> getDashboardStatistics() {
	    Map<String, Object> status = reservoirFeign.getReservoirsStatuts();
	    Double totalVolumeAtribue = planDistributionRepository.findAll()
				.stream()
				.mapToDouble(PlanDistribution::getVolumeAttribue)
				.sum();
	    Integer NbRegion = regionRepository.findAll().size();
	    status.put("totalVolumeAtribue", totalVolumeAtribue);
	    status.put("NbRegion", NbRegion);
	    
	    return ResponseEntity.ok(status);
	}
	public List<PlanDistribution>getBYstatus(Status status) {
		return planDistributionRepository.findByStatus(status);
	}
	
	@Scheduled(fixedRate = 60000)
	@Transactional
	public void completeScheduledPlans() {

	    List<PlanDistribution> plans =
	        planDistributionRepository.findByDatePlanifieeBeforeAndStatusIn(
	            LocalDateTime.now(),
	            List.of(Status.SHCEDULED, Status.RESTRECTED)
	        );

	    for (PlanDistribution plan : plans) {

	        Reservoir reservoir =reservoirFeign.getReservoirById(plan.getReservoirId());
	        Double newNiveauActuel =reservoir.getNiveauActuel() - plan.getVolumeAttribue();
	        reservoir.setNiveauActuel(newNiveauActuel);
	        reservoirFeign.UpdateReservooire(plan.getReservoirId(),reservoir);
	        plan.setStatus(Status.COMPLETED);
	    }

	    planDistributionRepository.saveAll(plans);
	}
	
}
