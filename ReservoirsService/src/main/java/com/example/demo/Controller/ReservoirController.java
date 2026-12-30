package com.example.demo.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Models.StatutReservoir;
import com.example.demo.Service.ReservoirService;
import com.example.demo.dto.ReservoirDto;

import jakarta.validation.Valid;
@PreAuthorize("hasRole('MANAGER')")
@RestController
@RequestMapping("/reservoirs")
public class ReservoirController {

	@Autowired
	private ReservoirService reservoirService;
	
	
	@GetMapping("/{id}")
	@PreAuthorize("hasRole('MANAGER') or hasRole( 'INTERNAL_SERVICE')")
	public ReservoirDto getReservoirById(@Valid @PathVariable Long id) {
		return ReservoirDto.toDto(reservoirService.getReservoirById(id));
	}
	
	@GetMapping("/nom/{nom}")
	public ReservoirDto getReservoirByNom(@Valid @PathVariable String nom) {
		return ReservoirDto.toDto(reservoirService.getReservoirByNom(nom));
	}
	@GetMapping("/statut/{statut}")
	public List<ReservoirDto> getReservoirByStatut(@Valid @PathVariable StatutReservoir statut) {
		return  ReservoirDto.toDtoList(reservoirService.getReservoirByStatut(statut));
	}
	@GetMapping("/all")
	public List<ReservoirDto> GetAll(){
		return ReservoirDto.toDtoList(reservoirService.GetAllReservoire());
	}
	@PostMapping("/add")
	public ResponseEntity<String>AddReservoire(@Valid @RequestBody ReservoirDto r){
		return reservoirService.addReservoir(ReservoirDto.toEntity(r));
	}
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String>DeleteReservoire(@Valid @PathVariable Long id){
		return reservoirService.deleteReservoir(id);
	}
	@PutMapping("/update/{id}")
	@PreAuthorize("hasRole('MANAGER') or hasRole( 'INTERNAL_SERVICE')")
	public ResponseEntity<String>UpdateReservooire(@Valid @PathVariable Long id,@Valid @RequestBody ReservoirDto r){
		return reservoirService.updateReservoir(id,ReservoirDto.toEntity(r));
	}
	@GetMapping("/statuts")
	@PreAuthorize("hasRole('MANAGER') or hasRole( 'INTERNAL_SERVICE')")
	public Map<String,Object> getReservoirsStatuts() {
	    return reservoirService.Status();
	}
}
