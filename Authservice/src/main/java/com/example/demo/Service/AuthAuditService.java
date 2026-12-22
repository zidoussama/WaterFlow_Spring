package com.example.demo.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.Models.AuthAuditEvent;
import com.example.demo.Repository.AuthAuditRepository;

import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthAuditService {
	@Autowired
	private AuthAuditRepository authAuditRepository;
	
	
	@Transactional
	public void record(String eventType, String username, String subject) {
		
		AuthAuditEvent auditEvent = new AuthAuditEvent();
		auditEvent.setEventType(eventType);
		auditEvent.setUsername(username);
		auditEvent.setSubject(subject);
		authAuditRepository.save(auditEvent);
	}
		 

}
