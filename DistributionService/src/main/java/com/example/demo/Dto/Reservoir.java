package com.example.demo.Dto;


import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;


@Data
public class Reservoir {
	
	
	private Long id;

	@NotBlank
	@Size(min = 3, max = 50)
	private String nom;

	@NotBlank
	private String localisation;

	@NotNull
	@DecimalMin(value = "0.0")
	private Double capacite;

	@NotNull
	@DecimalMin(value = "0.0")
	private Double niveauActuel;

	@NotNull
	private String statut;
}
