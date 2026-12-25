package com.example.demo.Listener;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

import com.example.demo.Dto.NiveauVarieEvent;

@Service
public class EventListner {
	
	@RabbitListener(queues = "itbs.q1")
	public void affiche(NiveauVarieEvent NiveauVarieEvent) {
		System.out.println("Le Message reçu : " + NiveauVarieEvent);
	}
}

