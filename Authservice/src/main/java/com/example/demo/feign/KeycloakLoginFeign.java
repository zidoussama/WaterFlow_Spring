package com.example.demo.feign;

import com.example.demo.config.FeignFormConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

import com.example.demo.dto.KeycloakToken;

@FeignClient(
		name = "keycloak-login",
		url = "${keycloak.server-url}",
		configuration = FeignFormConfig.class)
public interface KeycloakLoginFeign {

	@PostMapping(value = "/realms/{realm}/protocol/openid-connect/token",
	consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
	public KeycloakToken login(
			@PathVariable("realm") String realm,
			@RequestBody Map<String, ?> form);

	@PostMapping(
			value = "/realms/{realm}/protocol/openid-connect/logout",
			consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
	public void logout(
			@PathVariable("realm") String realm,
			@RequestBody Map<String, ?> form);
}
