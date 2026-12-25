package com.example.demo.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;

@Configuration
public class Rabbitconfig {

	@Bean
	public TopicExchange exchange() {
		return new TopicExchange("niveauVarieExchange", true, false);
	}
	

	
	@Bean
	public MessageConverter jsonMessageConverter() {
	    return new JacksonJsonMessageConverter();
	}
}