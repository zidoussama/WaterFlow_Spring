package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.web.server.ResponseStatusException;
import com.example.demo.Models.MesureNiveau;
import com.example.demo.Service.MesureNiveauService;
import com.example.demo.dto.MesureNiveauDto;

import jakarta.validation.Valid;

@RestController
@PreAuthorize("hasRole('MANAGER')")
@RequestMapping("/MesureNiveau")
public class MesureNiveauController {

	
	@Autowired
	private MesureNiveauService ms;
	
	
	
	@GetMapping("/getAll")
	public List<MesureNiveauDto>GetAll(){
		return MesureNiveauDto.toDtoList(ms.getAll());
	}
	@GetMapping("/getByReservoir/{id}")
	public Page<MesureNiveau>GetByReservoir(@PathVariable Long id, Pageable page){
		return ms.getByReservoir(id, page);
	}
	@GetMapping("/getByDate/{id}/{from}/{to}")
	public List<MesureNiveau>GetByDate(@PathVariable Long id,@PathVariable String from,@PathVariable String to){
		return ms.getByDate(id, java.time.LocalDateTime.parse(from), java.time.LocalDateTime.parse(to));
	}
	@GetMapping("/count/{id}")
	public Long Count(@PathVariable Long id) {
		return ms.MesureCount(id);
	}
	@GetMapping("/{id}")
	public MesureNiveauDto GetMesure(@PathVariable Long id) {
		return MesureNiveauDto.toDto(ms.GetMesure(id));
	}
	@PostMapping("/create")
	public ResponseEntity<String> create(@Valid @RequestBody MesureNiveauDto m) {
		return ms.add(m);
	}
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> delete(@PathVariable Long id) {
		return ms.deleteMesure(id);
	}
	@PutMapping("/update/{id}")
	public ResponseEntity<String> update(@Valid @PathVariable Long id, @RequestBody MesureNiveauDto m) {
		return ms.update(id,MesureNiveauDto.toEntity(m));
	}
}
