package com.example.demo.config;


import org.keycloak.OAuth2Constants;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.KeycloakBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class KeycloakAdminConfig {
	@Bean
		public Keycloak keycloakAdminClient(
				@Value("${keycloak.server-url}") String serverUrl,
				@Value("${keycloak.realm}") String realm,
					@Value("${keycloak.admin-realm:master}") String adminRealm,
				@Value("${keycloak.client-id}") String clientId,
					@Value("${keycloak.client-secret}") String clientSecret,
					@Value("${KEYCLOAK_ADMIN:}") String adminUsername,
					@Value("${KEYCLOAK_ADMIN_PASSWORD:}") String adminPassword) {
			if (adminUsername != null && !adminUsername.isBlank()
					&& adminPassword != null && !adminPassword.isBlank()) {
				return KeycloakBuilder.builder()
						.serverUrl(serverUrl)
						.realm(adminRealm)
						.clientId("admin-cli")
						.username(adminUsername)
						.password(adminPassword)
						.grantType(OAuth2Constants.PASSWORD)
						.build();
			}
		return KeycloakBuilder.builder()
				.serverUrl(serverUrl)
					.realm(adminRealm)
				.clientId(clientId)
				.clientSecret(clientSecret)
				.grantType(OAuth2Constants.CLIENT_CREDENTIALS)
				.build();
	 }

}
