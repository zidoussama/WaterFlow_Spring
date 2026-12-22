package com.example.demo.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.KeycloakToken;
import com.example.demo.feign.KeycloakLoginFeign;

import feign.FeignException;

@Service
public class KeycloakLoginService {
	@Autowired
	private KeycloakLoginFeign keycloakLoginFeign;

	@Value("${keycloak.realm}")
	private String realm;

	@Value("${keycloak.login-client-id}")
	private String loginClientId;

	@Value("${keycloak.login-client-secret}")
	private String loginClientSecret;

	public KeycloakToken login(String username, String password) {
		try {
			return keycloakLoginFeign.login(
					realm,
					"password",
					loginClientId,
					loginClientSecret,
					username,
					password);
		} catch (FeignException.BadRequest | FeignException.Unauthorized ex) {
			throw new ResponseStatusException(
					org.springframework.http.HttpStatus.UNAUTHORIZED,
					"Invalid username or password.");
		} catch (FeignException.TooManyRequests ex) {
			throw new ResponseStatusException(
					org.springframework.http.HttpStatus.TOO_MANY_REQUESTS,
					"Too many login attempts.");
		} catch (FeignException ex) {
			if (ex.status() >= 500) {
				throw new ResponseStatusException(
						org.springframework.http.HttpStatus.BAD_GATEWAY,
						"Identity provider is unavailable.");
			}
			throw new ResponseStatusException(
					org.springframework.http.HttpStatus.UNAUTHORIZED,
					"Invalid username or password.");
		}
	}

	public void logout(String refreshToken) {
		if (refreshToken == null || refreshToken.isBlank()) {
			return;
		}

		try {
			keycloakLoginFeign.logout(
					realm,
					loginClientId,
					loginClientSecret,
					refreshToken);
		} catch (FeignException ex) {
			// The local session is invalidated even if Keycloak is unavailable.
		}
	}
}
