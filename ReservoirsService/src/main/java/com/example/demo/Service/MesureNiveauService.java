package com.example.demo.Service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import com.example.demo.Models.MesureNiveau;
import com.example.demo.Models.Reservoir;
import com.example.demo.Models.StatutReservoir;
import com.example.demo.Repository.MesureNiveauRepository;
import com.example.demo.Repository.ReservoirReposiory;
import com.example.demo.dto.MesureNiveauDto;
import com.example.demo.dto.NiveauVarieEvent;

@Service
public class MesureNiveauService {
	
	@Autowired
	private MesureNiveauRepository MnRepo;
	@Autowired
	private ReservoirReposiory rv;
	@Autowired
	private RabbitTemplate rabbitTemplate;
	
	
	
	public List<MesureNiveau>getAll(){
		return MnRepo.findAll();
	}
	public MesureNiveau GetMesure(Long id) {
		return MnRepo.findById(id).orElseThrow(() ->
				new ResponseStatusException(HttpStatus.NOT_FOUND, "Mesure not found"));
	}
	public ResponseEntity<String> add(MesureNiveauDto dto) {
		if (dto.reservoirId() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "reservoirId is required");
		}
	    Reservoir reservoir = rv.findById(dto.reservoirId())
	    		.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Reservoir not found"));
	    
	    if(dto.volume()>reservoir.getCapacite()) {
	    	throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Volume cannot exceed reservoir capacity");
	    }
	    MesureNiveau mesure = MesureNiveauDto.toEntity(dto);
	    mesure.setReservoir(reservoir);
	    MnRepo.save(mesure);
	    reservoir.setNiveauActuel(mesure.getVolume());
	    if (mesure.getVolume() < reservoir.getCapacite() * 0.2) {
	        reservoir.setStatut(StatutReservoir.CRITIQUE);
	    } else if (mesure.getVolume() < reservoir.getCapacite() * 0.5) {
	        reservoir.setStatut(StatutReservoir.ALERTE);
	    } else {
	        reservoir.setStatut(StatutReservoir.NORMAL);
	    }
	    rv.save(reservoir);
	    NiveauVarieEvent event = new NiveauVarieEvent(
	            reservoir.getId(),
	            reservoir.getNiveauActuel(),
	            mesure.getVolume(),
	            reservoir.getCapacite(),
	            reservoir.getStatut().toString(),
	            mesure.getDateMesure()
	    );
	    rabbitTemplate.convertAndSend("niveauVarieExchange", "niveau.varie", event);
	    
	 
	    return ResponseEntity.ok("Mesure saved.");
	}
	public ResponseEntity<String>deleteMesure(Long id){
		MnRepo.findById(id).ifPresentOrElse(c->{
			MnRepo.deleteById(id);
		},
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Mesure not found");
				}
				);
		return ResponseEntity.ok("Mesure deleted successfully");
	}
	public Long MesureCount(Long id) {
		rv.findById(id).orElseThrow(()->
				new ResponseStatusException(HttpStatus.NOT_FOUND,"reservoire not found"));
		return MnRepo.countByReservoirId(id);
	}
	public Page<MesureNiveau> getByReservoir(Long id, Pageable page) {
		rv.findById(id).orElseThrow(() ->
				new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found"));
		return MnRepo.findByReservoirId(id, page);
	}
	public List<MesureNiveau>getByDate(Long id,LocalDateTime from,LocalDateTime to){
		rv.findById(id).orElseThrow(() ->
				new ResponseStatusException(HttpStatus.NOT_FOUND, "Reservoir not found"));
		return MnRepo.findByReservoirIdAndDateMesureBetweenOrderByDateMesureDesc(id, from, to);
	}
	public ResponseEntity<String>create(MesureNiveau m) {
		MnRepo.save(m);
		return ResponseEntity.ok("saved");
	}
	public ResponseEntity<String> update(Long id, MesureNiveau mesureNiveau) {

	    MesureNiveau p = MnRepo.findById(id)
	        .orElseThrow(() ->
	            new ResponseStatusException(
	                HttpStatus.NOT_FOUND, "Measurement not found"
	            )
	        );

	    p.setDateMesure(mesureNiveau.getDateMesure());
	    p.setVolume(mesureNiveau.getVolume());

	    p.setReservoir(
	        rv.findById(mesureNiveau.getReservoir().getId())
	            .orElseThrow(() ->
	                new ResponseStatusException(
	                    HttpStatus.NOT_FOUND, "Reservoir not found"
	                )
	            )
	    );

	    MnRepo.save(p);

	    return ResponseEntity.ok("Updated");
	}
}
