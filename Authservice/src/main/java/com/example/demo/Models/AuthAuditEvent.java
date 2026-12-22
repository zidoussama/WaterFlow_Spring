package com.example.demo.Models;

import java.time.Instant;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class AuthAuditEvent {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(nullable = false, length = 80)
	private String eventType;
	
	@Column(length = 160)
	private String username;
	
	@Column(length = 160)
	private String subject;
	
	@Column(nullable = false)
	private Instant createdAt = Instant.now();
}
