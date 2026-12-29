package com.example.demo.config;

import java.util.HashSet;
import java.util.Set;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.core.authority.mapping.GrantedAuthoritiesMapper;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

	@Bean
	 public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http.csrf(csrf -> csrf.ignoringRequestMatchers(
				"/auth/login",
				"/auth/refresh",
				"/auth/logout",
				"/auth/register"
				))
		.authorizeHttpRequests(auth -> auth
				.requestMatchers(HttpMethod.POST,
						"/auth/register",
						"/auth/login",
						"/auth/refresh",
						"/auth/logout").permitAll()
				.requestMatchers("/api/auth/public/**").permitAll()
				.requestMatchers(
						"/swagger-ui.html",
						"/swagger-ui/**",
						"/v3/api-docs/**",
						"/actuator/health").permitAll()
				.requestMatchers(HttpMethod.GET,
						"/api/auth/public/**",
						"/actuator/health",
						"/swagger-ui.html",
						"/swagger-ui/**",
						"/v3/api-docs/**").permitAll()
				.anyRequest().authenticated()
				)
		.oauth2ResourceServer(oauth2 -> oauth2.jwt(
				jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())))
		.oauth2Login(oauth -> oauth.defaultSuccessUrl("/api/auth/me", false))
		.logout(logout -> logout.logoutUrl("/logout")
				.logoutSuccessUrl("/")
				.invalidateHttpSession(true)
				.clearAuthentication(true)
				.deleteCookies("JSESSIONID")
	 );
	 // CSRF remains enabled for session-based browser authentication.
	 return http.build();
	    }

	    @Bean
	    public JwtAuthenticationConverter jwtAuthenticationConverter() {
	    	JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
	    	converter.setJwtGrantedAuthoritiesConverter(jwt -> {
	    		Set<GrantedAuthority> authorities = new HashSet<>();

	    		Object realmAccessValue = jwt.getClaims().get("realm_access");
	    		if (realmAccessValue instanceof java.util.Map<?, ?> realmAccess) {
	    			Object rolesValue = realmAccess.get("roles");
	    			if (rolesValue instanceof java.util.Collection<?> roles) {
	    				roles.stream()
	    						.filter(String.class::isInstance)
	    						.map(String.class::cast)
	    						.map(role -> new SimpleGrantedAuthority("ROLE_" + role))
	    						.forEach(authorities::add);
	    			}
	    		}

	    		return authorities;
	    	});
	    	return converter;
	    }
	
	@Bean
		public GrantedAuthoritiesMapper userAuthoritiesMapper() {
		return authorities -> {Set<GrantedAuthority> mapped = new HashSet<>(authorities);
			authorities.stream()
				.filter(OidcUserAuthority.class::isInstance)
				.map(OidcUserAuthority.class::cast)
				.forEach(oidc -> {
					Object realmAccess = oidc.getAttributes().get("realm_access");
					if (realmAccess instanceof java.util.Map<?, ?> realmMap) {
						Object roles = realmMap.get("roles");
						if (roles instanceof java.util.Collection<?> roleList) {
							roleList.stream()
							.filter(String.class::isInstance)
							.map(String.class::cast)
							.map(role -> new SimpleGrantedAuthority("ROLE_" + role))
							.forEach(mapped::add);
						}
					}
				});
			return mapped;
		};
	 }
	
}
