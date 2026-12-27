package com.example.demo.Dto;

import java.time.LocalDateTime;
import java.util.List;

import com.example.demo.Models.PlanDistribution;
import com.example.demo.Models.Region;
import com.example.demo.Models.Status;

public record PlanDistributionDto(
		Long id,
		Long region,
		Long reservoirId,
		Double volumeAttribue,
		LocalDateTime datePlanifiee,
		Status status
		) {
	
	
	public static PlanDistributionDto toDto (PlanDistribution planDistribution) {
		return new PlanDistributionDto(
				planDistribution.getId(),
				planDistribution.getRegion().getId(),
				planDistribution.getReservoirId(),
				planDistribution.getVolumeAttribue(),
				planDistribution.getDatePlanifiee(),
				planDistribution.getStatus()
				);
	}
	public static PlanDistribution toEntity (PlanDistributionDto planDistributionDto) {
		PlanDistribution planDistribution = new PlanDistribution();
		planDistribution.setId(planDistributionDto.id());
		planDistribution.setReservoirId(planDistributionDto.reservoirId());
		planDistribution.setVolumeAttribue(planDistributionDto.volumeAttribue());
		planDistribution.setDatePlanifiee(planDistributionDto.datePlanifiee());
		Region r = new Region();
		r.setId(planDistributionDto.region());
		planDistribution.setRegion(r);
		planDistribution.setStatus(planDistributionDto.status());
		return planDistribution;
	}
	
	
	public static List<PlanDistributionDto> toDtoList(List<PlanDistribution> planDistributions) {
		return planDistributions.stream()
				.map(PlanDistributionDto::toDto)
				.toList();
	}
	public static List<PlanDistribution> toEntityList(List<PlanDistributionDto> planDistributionDtos) {
		return planDistributionDtos.stream()
				.map(PlanDistributionDto::toEntity)
				.toList();
	}

}
