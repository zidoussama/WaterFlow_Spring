package com.example.demo.Controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.*;

import com.example.demo.Service.AuthAuditService;
import com.example.demo.dto.CurrentUserResponse;
@RestController
@RequestMapping("/api/auth")

public class AuthController {
	@Autowired
	private AuthAuditService auditService;
	
	@GetMapping("/public/status")
	 public ResponseEntity<String> status() {
	 return ResponseEntity.ok("AuthService is running");
	 }
	@GetMapping("/me")
	 public CurrentUserResponse me(Authentication authentication) {
		OidcUser user = (OidcUser) authentication.getPrincipal();
		List<String> authorities = authentication.getAuthorities().stream()
				.map(GrantedAuthority::getAuthority)
				.toList();
		auditService.record("PROFILE_ACCESSED",
				user.getPreferredUsername(),
				user.getSubject()
				);
	 return new CurrentUserResponse(
			 user.getSubject(),
			 user.getPreferredUsername(),
			 user.getEmail(),
			 user.getGivenName(),
			 user.getFamilyName(),
			 authorities
			 );
	 }


}
