package com.example.demo.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.example.demo.Models.MesureNiveau;
import com.example.demo.Models.Reservoir;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record MesureNiveauDto (	
	Long id,
	@NotNull @DecimalMin("0.0") Double volume,
	@NotNull Long reservoirId,
	@NotNull LocalDateTime dateMesure){
	
	public static MesureNiveau toEntity(MesureNiveauDto dto) {
		MesureNiveau m = new MesureNiveau();
		m.setVolume(dto.volume);
		m.setDateMesure(dto.dateMesure);
		Reservoir reservoir = new Reservoir();
		reservoir.setId(dto.reservoirId);
		m.setReservoir(reservoir);
		return m;
	}
	
	public static MesureNiveauDto toDto(MesureNiveau m) {
		  return new MesureNiveauDto(
				  m.getId(),
				  m.getVolume(),
				  m.getReservoir() == null ? null : m.getReservoir().getId(),
				  m.getDateMesure()
				  );
	}
	public static List<MesureNiveau> toEntityList(List<MesureNiveauDto> mdto){
		return mdto.stream()
				.map(MesureNiveauDto::toEntity)
				.toList();
				
	}
	public static List<MesureNiveauDto> toDtoList(List<MesureNiveau> MesureNiveau){
		return MesureNiveau.stream()
				.map(MesureNiveauDto::toDto)
				.toList();
	}
}

