package com.example.demo.feign;

import java.util.List;
import java.util.Map;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.example.demo.Dto.Reservoir;
import com.example.demo.config.FeignInternalAuthConfig;

import jakarta.validation.Valid;

@FeignClient(name = "ReservoirsService",configuration = FeignInternalAuthConfig.class)
public interface ReservoirFeign {

	@GetMapping("/reservoirs/{id}")
	public Reservoir getReservoirById(@Valid @PathVariable Long id);
	@GetMapping("/reservoirs/nom/{nom}")
	public Reservoir getReservoirByNom(@Valid @PathVariable String nom);
	@GetMapping("/reservoirs/statut/{statut}")
	public List<Reservoir> getReservoirByStatut(@Valid @PathVariable String statut);
	@GetMapping("/reservoirs/all")
	public List<Reservoir> GetAll();
	@PostMapping("/reservoirs/add")
	public ResponseEntity<String>AddReservoire(@Valid @RequestBody Reservoir r);
	@DeleteMapping("/reservoirs/delete/{id}")
	public ResponseEntity<String>DeleteReservoire(@Valid @PathVariable Long id);
	@PutMapping("/reservoirs/update/{id}")
	public ResponseEntity<String>UpdateReservooire(@Valid @PathVariable Long id,@Valid @RequestBody Reservoir r);
	@GetMapping("/reservoirs/statuts")
	public Map<String,Object> getReservoirsStatuts();
	
}
