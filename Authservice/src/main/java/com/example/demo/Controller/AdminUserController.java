package com.example.demo.Controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.UserSummary;
import com.example.demo.Service.KeycloakUserService;
@RestController
@RequestMapping("/api/auth/admin/users")
@PreAuthorize("hasAuthority('ROLE_admin')")
public class AdminUserController {
	
	private final KeycloakUserService userService;
	
	public AdminUserController(KeycloakUserService userService) {
		this.userService = userService;
	}
	
	@GetMapping
	public List<UserSummary> findAll() {
		return userService.findAll();
	}
	@GetMapping("/{id}")
	public UserSummary findById(@PathVariable String id) {
		return userService.findById(id);
	}
	@DeleteMapping("/{id}")
	public ResponseEntity<String> delete(@PathVariable String id) {
		userService.delete(id);
		return ResponseEntity.ok("User deleted successfully.");
	}
}
