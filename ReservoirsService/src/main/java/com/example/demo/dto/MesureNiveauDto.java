package com.example.demo.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.example.demo.Models.MesureNiveau;
import com.example.demo.Models.Reservoir;


public record MesureNiveauDto (	
	Long id,
	Double volume,
	Reservoir reservoirId,
	LocalDateTime dateMesure){
	
	public MesureNiveau toEntity() {
		MesureNiveau m = new MesureNiveau();
		m.setId(this.id);
		m.setVolume(this.volume);
		m.setDateMesure(this.dateMesure);
		return m;
	}
	
	public static MesureNiveauDto toDto(MesureNiveau m) {
		  return new MesureNiveauDto(
				  m.getId(),
				  m.getVolume(),
				  m.getReservoir(),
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

