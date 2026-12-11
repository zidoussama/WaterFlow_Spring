package com.example.demo.Models;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class MesureNiveau {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@NotNull
	@ManyToOne
	@JoinColumn(name = "reservoir_id",nullable = false)
	private Reservoir reservoir;
	
	@NotNull
	@DecimalMin(value = "0.0")
	@Column(nullable = false)
	private Double volume;
	
    @NotNull
    @Column(nullable = false)
	private LocalDateTime dateMesure;

}
