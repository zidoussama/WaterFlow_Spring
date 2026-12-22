
package com.example.demo.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(

    @NotBlank
    @Size(max = 80)
    String username,

    @NotBlank
    @Email
    @Size(max = 160)
    String email,

    @NotBlank
    @Size(min = 8, max = 100)
    String password,

    @NotBlank
    @Size(max = 80)
    String firstName,

    @NotBlank
    @Size(max = 80)
    String lastName

) {}
