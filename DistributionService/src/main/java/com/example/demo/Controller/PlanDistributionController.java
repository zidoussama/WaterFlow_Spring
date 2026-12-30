package com.example.demo.Controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Dto.PlanDistributionDto;
import com.example.demo.Models.Status;
import com.example.demo.Service.PlanDistributionService;

import jakarta.validation.Valid;

@RestController
@PreAuthorize("hasRole('MANAGER')")
@RequestMapping("/plan-distribution")
public class PlanDistributionController {
	@Autowired
	private PlanDistributionService planDistributionService;
	
	
	@GetMapping("/getPlanByRegionId/{regionId}")
	public List<PlanDistributionDto> getPlanDistributionByRegionId(@PathVariable Long regionId) {
		return PlanDistributionDto.toDtoList(planDistributionService.getPlanDistributionByRegionId(regionId));
	}
	@GetMapping("/getPlanByReservoirId/{reservoirId}")
	public List<PlanDistributionDto> getPlanDistributionByReservoirId(@PathVariable Long reservoirId) {
		return PlanDistributionDto.toDtoList(planDistributionService.getPlanDistributionByReservoirId(reservoirId));
	}
	@GetMapping("/getPlanByDatePlanifiee/{datePlanifiee}")
	public PlanDistributionDto getPlanDistributionByDatePlanifiee(@PathVariable LocalDateTime datePlanifiee) {
		return PlanDistributionDto.toDto(planDistributionService.getPlanDistributionByDatePlanifiee(datePlanifiee));
	}
	@PostMapping("/savePlanDistribution")
	public ResponseEntity<String> savePlanDistribution(@Valid @RequestBody PlanDistributionDto planDistributionDto) {
		return planDistributionService.savePlanDistribution(PlanDistributionDto.toEntity(planDistributionDto));
	}
	@DeleteMapping("/deletePlanDistribution/{id}")
	public ResponseEntity<String> deletePlanDistribution(@PathVariable Long id) {
		return planDistributionService.deletePlanDistribution(id);
	}
	@GetMapping("/getAllPlanDistribution")
	public List<PlanDistributionDto> getAllPlanDistribution() {
		return PlanDistributionDto.toDtoList(planDistributionService.getAllPlanDistributions());
	}
	@GetMapping("/getPlanDistributionById/{id}")
	public PlanDistributionDto getPlanDistributionById(@PathVariable Long id) {
		return PlanDistributionDto.toDto(planDistributionService.getPlanDistributionById(id));
	}
	@PutMapping("/updatePlanDistribution/{id}")
	public ResponseEntity<String> updatePlanDistribution(@PathVariable Long id,
			@Valid @RequestBody PlanDistributionDto planDistributionDto) {
		return planDistributionService.updatePlanDistribution(id, PlanDistributionDto.toEntity(planDistributionDto));
	}
	@GetMapping("/DahboardStatistics")
	public ResponseEntity<Map<String,Object>> getDashboardStatistics() {
		return planDistributionService.getDashboardStatistics();
	}
	@GetMapping("/getPlanDistributionByStatus/{status}")
	public List<PlanDistributionDto> getPlanDistributionByStatus(@PathVariable Status status) {
		return PlanDistributionDto.toDtoList(planDistributionService.getBYstatus(status));
	}
}
