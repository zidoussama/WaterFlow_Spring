
package com.example.demo.Service;

import java.util.List;

import jakarta.ws.rs.core.Response;

import org.keycloak.admin.client.Keycloak;
import org.keycloak.representations.idm.CredentialRepresentation;
import org.keycloak.representations.idm.UserRepresentation;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.RegisterRequest;
import com.example.demo.dto.UserSummary;

@Service
public class KeycloakUserService {

    private final Keycloak keycloak;
    private final String realm;

    public KeycloakUserService(
            Keycloak keycloak,
            @Value("${keycloak.realm}") String realm) {

        this.keycloak = keycloak;
        this.realm = realm;
    }

    public ResponseEntity<String> register(RegisterRequest request) {
		// 1. Create user representation
        UserRepresentation user = new UserRepresentation();

        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());

        user.setEnabled(true);
        user.setEmailVerified(false);

        // 2. Configure password
        CredentialRepresentation password = new CredentialRepresentation();

        password.setType(CredentialRepresentation.PASSWORD);
        password.setValue(request.password());
        password.setTemporary(true);

        user.setCredentials(List.of(password));

        // 3. Create user in Keycloak
        try (Response response = keycloak
                .realm(realm)
                .users()
                .create(user)) {

            int status = response.getStatus();

            if (status == Response.Status.CONFLICT.getStatusCode()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Username or email already exists."
                );
            }

            if (status != Response.Status.CREATED.getStatusCode()) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Keycloak could not create the user. HTTP status: " + status
                );
            }

            // 4. Extract generated Keycloak user ID
            String location = response.getHeaderString("Location");

            if (location == null || location.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "User created, but Keycloak did not return its ID."
                );
            }

            String userId = location.substring(
                    location.lastIndexOf('/') + 1
            );

            // 5. Return HTTP 201
            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(userId);
        }
    }
    public List<UserSummary> findAll() {

        return keycloak.realm(realm)
                .users()
                .list()
                .stream()
                .map(UserSummary::toSummary)
                .toList();
    }
    
    public UserSummary findById(String id) {
        UserRepresentation user = keycloak.realm(realm)
                .users()
                .get(id)
                .toRepresentation();

        return UserSummary.toSummary(user);
    }
    public ResponseEntity<String> delete(String id) {

        try (Response response = keycloak.realm(realm)
                .users()
                .delete(id)) {

            if (response.getStatus() == 404) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                );
            }

            if (response.getStatus() != 204) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Keycloak could not delete the user."
                );
            }
        }

        return ResponseEntity.ok("User deleted successfully.");
    }

    
}
