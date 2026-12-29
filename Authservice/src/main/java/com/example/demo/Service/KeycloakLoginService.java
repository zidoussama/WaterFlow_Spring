package com.example.demo.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

import com.example.demo.dto.KeycloakToken;
import com.example.demo.feign.KeycloakLoginFeign;

import feign.FeignException;

@Service
public class KeycloakLoginService {
	@Autowired
	private KeycloakLoginFeign keycloakLoginFeign;

	@Value("${keycloak.realm}")
	private String realm;

	@Value("${keycloak.server-url}")
	private String serverUrl;

	@Value("${spring.security.oauth2.client.registration.keycloak.client-id}")
	private String loginClientId;

	@Value("${spring.security.oauth2.client.registration.keycloak.client-secret}")
	private String loginClientSecret;

	public KeycloakToken login(String username, String password) {
		try {
				return keycloakLoginFeign.login(realm, Map.of(
						"grant_type", "password",
						"client_id", loginClientId,
						"client_secret", loginClientSecret,
						"username", username,
						"password", password));
		} catch (FeignException.TooManyRequests ex) {
				throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
						"Too many login attempts.");
		} catch (FeignException ex) {
				System.err.println("Keycloak login rejected request: "
						+ ex.status() + " " + ex.contentUTF8());
				if (ex.status() >= 500) {
				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
						"Identity provider is unavailable.");
			}
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid username or password.");
		}
	}

	public KeycloakToken refresh(String refreshToken) {
		if (refreshToken == null || refreshToken.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Refresh token is required.");
		}
		try {
			return keycloakLoginFeign.login(realm, Map.of(
					"grant_type", "refresh_token",
					"client_id", loginClientId,
					"client_secret", loginClientSecret,
					"refresh_token", refreshToken));
		} catch (FeignException ex) {
			if (ex.status() >= 500) {
				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
						"Identity provider is unavailable.");
			}
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
					"Refresh token is invalid or expired.");
		}
	}

	public void logout(String refreshToken) {
		if (refreshToken == null || refreshToken.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Refresh token is required.");
		}
		try {
			keycloakLoginFeign.logout(realm, Map.of(
					"client_id", loginClientId,
					"client_secret", loginClientSecret,
					"refresh_token", refreshToken));
		} catch (FeignException ex) {
			if (ex.status() >= 500) {
				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
						"Identity provider is unavailable.");
			}
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
					"Invalid or expired refresh token.");
		}
	}
}
