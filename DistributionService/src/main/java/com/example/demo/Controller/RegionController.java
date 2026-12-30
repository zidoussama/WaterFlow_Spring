package com.example.demo.Controller;

import java.util.List;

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

import com.example.demo.Dto.RegionDto;
import com.example.demo.Models.Priority;
import com.example.demo.Service.RegionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/regions")
@PreAuthorize("hasRole('MANAGER')")
public class RegionController {
	@Autowired
	private RegionService regionservice;
	
	@GetMapping("/getAll")
	public List<RegionDto> getAllRegions() {
		return RegionDto.toDtoList(regionservice.getallRegion());
	}
	@GetMapping("/getByPriority/{priority}")
	public List<RegionDto> getRegionByPriority(@PathVariable Priority priority) {
		return RegionDto.toDtoList(regionservice.getRegionByPriority(priority));
	}
	@GetMapping("/getByRegionId/{id}")
	public RegionDto getRegionById(@PathVariable Long id) {
		return RegionDto.toDto(regionservice.getRegionById(id));
	}
	@GetMapping("/getByNom/{nom}")
	public RegionDto getRegionByNom(@Valid @PathVariable String nom) {
		return RegionDto.toDto(regionservice.getRegionByNom(nom));
	}
	@GetMapping("/getBySuperficieAgricole/{superficieAgricole}")
	public RegionDto getRegionBySuperficieAgricole(@Valid @PathVariable Double superficieAgricole) {
		return RegionDto.toDto(regionservice.getRegionBySuperficieAgricole(superficieAgricole));
	}
	@PostMapping("/create")
	public ResponseEntity<String> createRegion(@Valid @RequestBody RegionDto regionDto) {
		return regionservice.saveRegion(RegionDto.toEntity(regionDto));
	}
	@PutMapping("/update/{id}")
	public ResponseEntity<String> updateRegion(
			@PathVariable Long id,
			@Valid @RequestBody RegionDto regionDto) {
		return regionservice.updateRegion(id, RegionDto.toEntity(regionDto));
	}
	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> deleteRegion(@PathVariable Long id) {
		return regionservice.deleteRegion(id);
	}
	
	
	

}
