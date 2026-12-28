package com.example.demo.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.Models.Priority;
import com.example.demo.Models.Region;
import com.example.demo.Repository.RegionRepository;

@Service
public class RegionService {
	@Autowired
	private RegionRepository regionRepository;
	
	
	public Region getRegionByNom(String nom) {
		return regionRepository.findByNom(nom).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found"));
	}
	
	public List<Region> getRegionByPriority(Priority priority) {
		return regionRepository.findBypriority(priority);
	}
	public Region getRegionBySuperficieAgricole(Double superficieAgricole) {
		return regionRepository.findBysuperficieAgricole(superficieAgricole);
	}
	public ResponseEntity<String> saveRegion(Region region) {
		regionRepository.save(region);
		return ResponseEntity.ok("Region saved successfully");
	}
	public Region getRegionById(Long id) {
		return 	regionRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found"));
	}
	public List<Region> getallRegion() {
		return regionRepository.findAll();
	}
	public ResponseEntity<String> deleteRegion(Long id) {
		regionRepository.findById(id).ifPresentOrElse(
				c->{
					regionRepository.delete(c);
				}, 
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found");
				}
				);
		return ResponseEntity.ok("Region deleted successfully");
	}
	public ResponseEntity<String> updateRegion(Long id, Region region) {
		regionRepository.findById(id).ifPresentOrElse(
				c->{
					c.setNom(region.getNom());
					c.setSuperficieAgricole(region.getSuperficieAgricole());
					c.setBesoinEau(region.getBesoinEau());
					c.setPriority(region.getPriority());
					regionRepository.save(c);
				}, 
				()->{
					throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found");
				}
				);
		return ResponseEntity.ok("Region updated successfully");
	}
	

}
