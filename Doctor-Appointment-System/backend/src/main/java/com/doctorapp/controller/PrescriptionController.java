package com.doctorapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.doctorapp.entity.Prescription;
import com.doctorapp.repository.PrescriptionRepository;

@RestController @RequestMapping("/api/prescriptions") @CrossOrigin("*")
public class PrescriptionController {
    @Autowired private PrescriptionRepository repo;
    @PostMapping("/add") public Prescription add(@RequestBody Prescription p) { return repo.save(p); }
    @GetMapping("/appointment/{id}") public Prescription getByApp(@PathVariable Long id) { return repo.findByAppointmentId(id).get(); }
}