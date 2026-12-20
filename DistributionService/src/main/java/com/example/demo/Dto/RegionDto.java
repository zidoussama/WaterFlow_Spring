package com.example.demo.Dto;

import java.util.List;

import com.example.demo.Models.Region;

public record RegionDto(
	Long id,
	String nom,
	Double superficieAgricole,
	Double besoinEau
) {
	
	public static RegionDto toDto(Region region) {
		return new RegionDto(
				region.getId(), 
				region.getNom(), 
				region.getSuperficieAgricole(), 
				region.getBesoinEau());
	}
	public static Region toEntity(RegionDto regionDto) {
		Region region = new Region();
		region.setId(regionDto.id());
		region.setNom(regionDto.nom());
		region.setSuperficieAgricole(regionDto.superficieAgricole());
		region.setBesoinEau(regionDto.besoinEau());
		return region;
	}
	public static List<RegionDto> toDtoList(List<Region> regions) {
		return regions.stream()
				.map(RegionDto::toDto)
				.toList();
	}
	public static List<Region> toEntityList(List<RegionDto> regionDtos) {
		return regionDtos.stream()
				.map(RegionDto::toEntity)
				.toList();
	}

}
