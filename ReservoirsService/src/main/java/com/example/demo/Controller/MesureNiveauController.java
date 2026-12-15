package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Service.MesureNiveauService;
import com.example.demo.dto.MesureNiveauDto;

@RestController
@RequestMapping("/api/MesureNiveau")
public class MesureNiveauController {

	
	@Autowired
	private MesureNiveauService ms;
	
	
	
	@GetMapping("/getAll")
	public List<MesureNiveauDto>GetAll(){
		return ms.getAll();
	}
}
