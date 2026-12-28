package com.example.demo.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Models.Reservoir;
import com.example.demo.Models.StatutReservoir;
import com.example.demo.Repository.MesureNiveauRepository;
import com.example.demo.Repository.ReservoirReposiory;
import com.example.demo.dto.ReservoirDto;

@Service
public class ReservoirService {

	@Autowired
	private  ReservoirReposiory reservoirrepository;
	
	
	public Reservoir getReservoirById(Long id) {
		return reservoirrepository.findById(id).orElseThrow(() ->
				new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found"));
	}
	public ResponseEntity<String>addReservoir(Reservoir reservoir) {
		if (reservoir.getNiveauActuel() > reservoir.getCapacite()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current level cannot exceed capacity");
		}
		
		reservoirrepository.save(reservoir);
		return ResponseEntity.ok("Reservoir added successfully");
	}
	public ResponseEntity<String> updateReservoir(Long id, Reservoir reservoirDto) {
		reservoirrepository.findById(id).ifPresentOrElse(p -> {
			if (reservoirDto.getNiveauActuel() > reservoirDto.getCapacite()) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current level cannot exceed capacity");
			}
			p.setNom(reservoirDto.getNom());
			p.setLocalisation(reservoirDto.getLocalisation());
			p.setCapacite(reservoirDto.getCapacite());
			p.setNiveauActuel(reservoirDto.getNiveauActuel());
			p.setStatut(reservoirDto.getStatut());
			reservoirrepository.save(p);
		}, 
				()->{
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found");
			}
		);
		return ResponseEntity.ok("Reservoir updated successfully");
	}
	public ResponseEntity<String> deleteReservoir(Long id) {
		reservoirrepository.findById(id).ifPresentOrElse(p -> {
			reservoirrepository.delete(p);
		}, 
				()->{
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found");
			}
		);
		return ResponseEntity.ok("Reservoir deleted successfully");
	}
	public Reservoir getReservoirByNom(String nom) {
		return reservoirrepository.findByNom(nom).orElseThrow(() ->
				new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found"));
	}
	public List<Reservoir> getReservoirByStatut(StatutReservoir statut) {
		return  reservoirrepository.findByStatut(statut);
	}
	public List<Reservoir> GetAllReservoire(){
		return reservoirrepository.findAll();
	}
	
	public Map<String,Object> Status() {
	    Integer countCritique = reservoirrepository.countByStatut(StatutReservoir.CRITIQUE);
	    Integer NbReservoirs = reservoirrepository.findAll().size();
	    Double TotalCapacity = reservoirrepository.findAll().stream()
	            .mapToDouble(Reservoir::getCapacite)
	            .sum();
	    Double TotalCurrentLevel = reservoirrepository.findAll().stream()
	            .mapToDouble(Reservoir::getNiveauActuel)
	            .sum();
	    Map<String, Object> result = new HashMap<>();
	    result.put("countCritique", countCritique);
	    result.put("nbReservoirs", NbReservoirs);
	    result.put("totalCapacity", TotalCapacity);
	    result.put("totalCurrentLevel", TotalCurrentLevel);
	    
	    return result;
	}
}
