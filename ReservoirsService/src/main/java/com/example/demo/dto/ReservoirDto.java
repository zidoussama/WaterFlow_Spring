package com.example.demo.dto;

import java.util.List;

import com.example.demo.Models.MesureNiveau;
import com.example.demo.Models.Reservoir;
import com.example.demo.Models.StatutReservoir;

public record ReservoirDto(
	    Long id,
	    String nom,
	    String localisation,
	    Double capacite,
	    Double niveauActuel,
	    StatutReservoir statut,
	    List<MesureNiveau> mesuresNiveau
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
	            reservoir.getMesuresNiveau()
	        );
	    }

	    // DTO -> Entity
	    public Reservoir toEntity() {
	        Reservoir reservoir = new Reservoir();

	        reservoir.setId(this.id);
	        reservoir.setNom(this.nom);
	        reservoir.setLocalisation(this.localisation);
	        reservoir.setCapacite(this.capacite);
	        reservoir.setNiveauActuel(this.niveauActuel);
	        reservoir.setStatut(this.statut);
	        reservoir.setMesuresNiveau(this.mesuresNiveau);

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
