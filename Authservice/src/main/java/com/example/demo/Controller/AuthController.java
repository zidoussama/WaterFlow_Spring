package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.demo.Service.KeycloakLoginService;
import com.example.demo.Service.KeycloakUserService;
import com.example.demo.dto.KeycloakToken;
import com.example.demo.dto.Register;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	@Autowired
	private KeycloakLoginService keycloakLoginService;
	@Autowired
	private KeycloakUserService userService;

	@GetMapping("/public/status")
	public ResponseEntity<String> status() {
		return ResponseEntity.ok("AuthService is running");
	}
	
	 @PostMapping("/register")
	 public ResponseEntity<String> register(@Valid @RequestBody Register request) {
		 userService.register(request).getBody();
		 return ResponseEntity.ok("Account created. Complete email verification before sign-in.");
	 }

	@PostMapping("/login")
	public KeycloakToken login( @RequestBody String email, @RequestBody String password) {
		return keycloakLoginService.login(email, password);
	}

	@PostMapping("/logout")
	public ResponseEntity<String> logout(@RequestBody String refreshToken ) {
		keycloakLoginService.logout(refreshToken);
		return ResponseEntity.ok("Logged out.");
	}
}
