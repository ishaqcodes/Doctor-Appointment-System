package com.doctorapp.controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.doctorapp.entity.Doctor;
import com.doctorapp.repository.DoctorRepository;

@RestController 
@RequestMapping("/api/doctors") 
@CrossOrigin("*")
public class DoctorController {
    @Autowired private DoctorRepository repo;

    @GetMapping("/all") 
    public List<Doctor> getAll() { 
        // Humesha saare doctors return honge
        return repo.findAll(); 
    }

    @GetMapping("/user/{id}") 
    public ResponseEntity<Doctor> getByUserId(@PathVariable Long id) { 
        return repo.findByUserId(id)
                   .map(ResponseEntity::ok)
                   .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/update") 
    public Doctor update(@RequestBody Doctor d) {
        repo.findByUserId(d.getUser().getId()).ifPresent(doctor -> d.setId(doctor.getId()));
        return repo.save(d);
    }
}