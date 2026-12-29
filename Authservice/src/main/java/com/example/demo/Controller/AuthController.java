package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.demo.Service.KeycloakLoginService;
import com.example.demo.Service.KeycloakUserService;
import com.example.demo.dto.KeycloakToken;
import com.example.demo.dto.Login;
import com.example.demo.dto.LogoutRequest;
import com.example.demo.dto.Register;
import com.example.demo.dto.RefreshRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

	@Autowired
	private KeycloakLoginService keycloakLoginService;
	@Autowired
	private KeycloakUserService userService;

	@GetMapping("/public/status")
	public ResponseEntity<String> status() {
		return ResponseEntity.ok("AuthService is running");
	}
	@PreAuthorize("hasRole('ADMIN')")
	@PostMapping("/register")
	public ResponseEntity<String> register(@Valid @RequestBody Register request) {
		 return userService.register(request);
	 }

	@PostMapping("/login")
	public KeycloakToken login( @RequestBody Login request) {
		return keycloakLoginService.login(request.email(), request.password());
	}

	@PostMapping("/refresh")
	public KeycloakToken refresh(@Valid @RequestBody RefreshRequest request) {
		return keycloakLoginService.refresh(request.refreshToken());
	}

	@PostMapping("/logout")
	public ResponseEntity<String> logout(@Valid @RequestBody LogoutRequest request) {
		keycloakLoginService.logout(request.refreshToken());
		return ResponseEntity.ok("Logged out.");
	}
}
