package com.example.demo.Models;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.util.List;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Region {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	@Size(max = 50)
	@Column(nullable = false,length = 50)
	private String nom;
	@Column(nullable = false)
	@Min(value = 0)
	private Double superficieAgricole;
	@Column(nullable = false)
	@Min(value = 0)
	private Double besoinEau;
	
	@Enumerated(EnumType.STRING)
	private Priority priority;
	
	@OneToMany(mappedBy = "region", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<PlanDistribution> planDistributions;
}
