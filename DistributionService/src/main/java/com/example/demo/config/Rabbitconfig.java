package com.example.demo.config;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;

@Configuration
public class Rabbitconfig {

	@Bean
	public Queue queue() {
		return new Queue("niveauVarie.q1", true);}
	
	
	@Bean
	public TopicExchange exchange() {
		return new TopicExchange("niveauVarieExchange", true, false);
	}
	
	@Bean
	public Binding binding(Queue queue, TopicExchange exchange) {
		return BindingBuilder
				.bind(queue)
				.to(exchange)
				.with("niveau.varie")
				;
	}

	
	@Bean
	public MessageConverter jsonMessageConverter() {
	    return new JacksonJsonMessageConverter();
	}
}

