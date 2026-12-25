package com.example.demo.dto;

import java.time.LocalDateTime;

public record NiveauVarieEvent(
	    Long reservoirId,
	    Double ancienNiveau,
	    Double nouveauNiveau,
	    Double capacite,
	    String statut,
	    LocalDateTime date
	) {}