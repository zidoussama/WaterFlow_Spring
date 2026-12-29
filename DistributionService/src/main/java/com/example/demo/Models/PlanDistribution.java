package com.example.demo.Models;

import java.time.LocalDateTime;

import com.example.demo.Dto.Reservoir;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Entity
@Data
public class PlanDistribution {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "region_id", nullable = false)
	private Region region;
	
	@Column(nullable = false)
	@Min(value = 0)
	private Double volumeAttribue;
	
	@Column(nullable = false)
	@NotNull(message = "La date planifiée ne peut pas être nulle")
	private LocalDateTime datePlanifiee;
	
	@Column(nullable = false)
	@NotNull(message = "La date de distribution ne peut pas être nulle")
	private Long reservoirId;
	
	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Status Status;
	
	@Transient
	private Reservoir reservoir;
}
