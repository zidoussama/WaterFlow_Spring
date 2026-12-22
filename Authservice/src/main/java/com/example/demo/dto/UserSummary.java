package com.example.demo.dto;

import org.keycloak.representations.idm.UserRepresentation;

public record UserSummary(
    String id,
    String username,
    String email,
    boolean enabled,
    boolean emailVerified
) {
	
	public static UserSummary toSummary(UserRepresentation user) {
        return new UserSummary(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.isEnabled(),
                user.isEmailVerified()
        );
    }
}