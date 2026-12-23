package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record Login (
	 @NotBlank
	    @Size(max = 80)
		@Email
	    String email,

	    @NotBlank
	    @Size(min = 8, max = 100)
	    String password
) {}
