package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientManager;

import feign.RequestInterceptor;

@Configuration
public class FeignInternalAuthConfig {

	@Bean
	public RequestInterceptor internalTokenInterceptor(OAuth2AuthorizedClientManager manager) {

		return requestTemplate -> {

			OAuth2AuthorizeRequest request =
				    OAuth2AuthorizeRequest
				        .withClientRegistrationId("internal")
				        .principal("distribution-service")
				        .build();

			OAuth2AuthorizedClient client = manager.authorize(request);

			if (client == null) {
				throw new IllegalStateException("Unable to obtain internal access token");
			}

			requestTemplate.header("Authorization", "Bearer " + client.getAccessToken().getTokenValue());
		};
	}
}