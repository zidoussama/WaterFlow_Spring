package com.example.demo.Service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;
import com.example.demo.Models.MesureNiveau;
import com.example.demo.Repository.MesureNiveauRepository;
import com.example.demo.Repository.ReservoirReposiory;
import com.example.demo.dto.MesureNiveauDto;

@Service
public class MesureNiveauService {
	
	@Autowired
	private MesureNiveauRepository MnRepo;
	@Autowired
	private ReservoirReposiory rv;
	
	
	
	public List<MesureNiveau>getAll(){
		return MnRepo.findAll();
	}
	public MesureNiveau GetMesure(Long id) {
		return MnRepo.findById(id).get();
	}
	public ResponseEntity<String>Add(MesureNiveau m ){
		MnRepo.save(m);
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
		return MnRepo.findByReservoirId(id, page);
	}
	public List<MesureNiveau>getByDate(Long id,LocalDateTime from,LocalDateTime to){
		return MnRepo.findByReservoirIdAndDateMesureBetweenOrderByDateMesureDesc(id, from, to);
	}
	public ResponseEntity<String>create(MesureNiveau m) {
		MnRepo.save(m);
		return ResponseEntity.ok("saved");
	}
	public ResponseEntity<String>upadate(Long id,MesureNiveauDto MesureNiveau){
		MnRepo.findById(id).ifPresentOrElse(p->{
			p.setDateMesure(MesureNiveau.dateMesure());
			p.setVolume(MesureNiveau.volume());
			p.setReservoir(MesureNiveau.reservoirId());
			MnRepo.save(p);
		},
				()->{
				throw new ResponseStatusException(HttpStatus.NOT_FOUND,"messure not found");
				}
			);
		return ResponseEntity.ok("updated");
	}
}
