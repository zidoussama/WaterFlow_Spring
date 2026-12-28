package com.example.demo.dto;

import java.util.List;

import com.example.demo.Models.Reservoir;
import com.example.demo.Models.StatutReservoir;

public record ReservoirDto(
	    Long id,
	    String nom,
	    String localisation,
	    Double capacite,
	    Double niveauActuel,
	    StatutReservoir statut,
	    List<MesureNiveauDto> mesuresNiveau
	) {

	    // Entity -> DTO
	    public static ReservoirDto toDto(Reservoir reservoir) {
	        return new ReservoirDto(
	            reservoir.getId(),
	            reservoir.getNom(),
	            reservoir.getLocalisation(),
	            reservoir.getCapacite(),
	            reservoir.getNiveauActuel(),
	            reservoir.getStatut(),
	            reservoir.getMesuresNiveau() == null
	                    ? List.of()
	                    : MesureNiveauDto.toDtoList(reservoir.getMesuresNiveau())
	        );
	    }

	    // DTO -> Entity
	    public static Reservoir toEntity(ReservoirDto dto) {
	        Reservoir reservoir = new Reservoir();

	        reservoir.setId(dto.id);
	        reservoir.setNom(dto.nom);
	        reservoir.setLocalisation(dto.localisation);
	        reservoir.setCapacite(dto.capacite);
	        reservoir.setNiveauActuel(dto.niveauActuel);
	        reservoir.setStatut(dto.statut);

	        return reservoir;
	    }

	    // List<Entity> -> List<DTO>
	    public static List<ReservoirDto> toDtoList(List<Reservoir> reservoirs) {
	        return reservoirs.stream()
	                .map(ReservoirDto::toDto)
	                .toList();
	  
	    }

	    // List<DTO> -> List<Entity>
	    public static List<Reservoir> toEntityList(List<ReservoirDto> dtos) {
	        return dtos.stream()
	                .map(ReservoirDto::toEntity)
	                .toList();
	    }
}
