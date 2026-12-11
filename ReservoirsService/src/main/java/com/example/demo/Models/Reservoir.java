package com.example.demo.Models;

import java.util.List;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Data
public class Reservoir {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotBlank
	@Column(nullable = false, unique = true)
	@Size(min = 3, max = 50)
	private String nom;

	@NotBlank
	@Column(nullable = false)
	private String localisation;

	@NotNull
	@Column(nullable = false)
	@DecimalMin(value = "0.0")
	private Double capacite;

	@NotNull
	@DecimalMin(value = "0.0")
	private Double niveauActuel;

	@NotNull
	@Column(nullable = false)
	@Enumerated(EnumType.STRING)
	private StatutReservoir statut;

	@OneToMany(mappedBy = "reservoir",cascade = CascadeType.ALL, orphanRemoval = true)
	private List<MesureNiveau> mesuresNiveau;
}
