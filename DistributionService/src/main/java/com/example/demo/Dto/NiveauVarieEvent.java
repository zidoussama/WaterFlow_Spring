package com.example.demo.Dto;

import java.time.LocalDateTime;

public record NiveauVarieEvent(
	    Long reservoirId,
	    Double ancienNiveau,
	    Double nouveauNiveau,
	    Double capacite,
	    String statut,
	    LocalDateTime date
	) {}