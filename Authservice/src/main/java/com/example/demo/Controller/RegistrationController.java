package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Service.AuthAuditService;
import com.example.demo.Service.KeycloakUserService;
import com.example.demo.dto.RegisterRequest;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class RegistrationController {
	
	@Autowired
	private KeycloakUserService userService;
	@Autowired
	private AuthAuditService auditService;
	
	 @PostMapping("/register")
	 public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
		 String userId = userService.register(request).getBody();
		 auditService.record("USER_REGISTERED", request.username(), userId);
	 return ResponseEntity.ok("Account created. Complete email verification before sign-in.");
	 }

}
