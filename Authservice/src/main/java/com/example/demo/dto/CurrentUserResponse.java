package com.example.demo.dto;

import java.util.List;
public record CurrentUserResponse(
 String subject,
 String username,
 String email,
 String firstName,
 String lastName,
 List<String> authorities) {}