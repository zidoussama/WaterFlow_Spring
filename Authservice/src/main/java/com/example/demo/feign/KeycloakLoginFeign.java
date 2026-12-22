package com.example.demo.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.demo.dto.KeycloakToken;

@FeignClient(name = "keycloak-login", url = "${keycloak.server-url}")
public interface KeycloakLoginFeign {

	@PostMapping(value = "/realms/{realm}/protocol/openid-connect/token",
	consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
	public KeycloakToken login(
			@PathVariable("realm") String realm,
			@RequestParam("grant_type") String grantType,
			@RequestParam("client_id") String clientId,
			@RequestParam(value = "client_secret", required = false) String clientSecret,
			@RequestParam("username") String username,
			@RequestParam("password") String password);

	@PostMapping(
			value = "/realms/{realm}/protocol/openid-connect/logout",
			consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
	public void logout(
			@PathVariable("realm") String realm,
			@RequestParam("client_id") String clientId,
			@RequestParam(value = "client_secret", required = false) String clientSecret,
			@RequestParam("refresh_token") String refreshToken);
}
