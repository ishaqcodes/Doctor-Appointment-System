package com.doctorapp.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.doctorapp.entity.Appointment;
import com.doctorapp.repository.AppointmentRepository;

@RestController @RequestMapping("/api/appointments") @CrossOrigin("*")
public class AppointmentController {
    @Autowired private AppointmentRepository repo;
    @PostMapping("/book") public Appointment book(@RequestBody Appointment a) { return repo.save(a); }
    @GetMapping("/patient/{id}") public List<Appointment> getPatientApps(@PathVariable Long id) { return repo.findByPatientId(id); }
    @GetMapping("/doctor/{id}") public List<Appointment> getDoctorApps(@PathVariable Long id) { 
        // Logic to fetch doctor ID from user ID
        return repo.findByDoctorId(id); 
    }
    @PutMapping("/update/{id}")
public void updateStatus(@PathVariable Long id, @RequestParam String status) {
    Appointment a = repo.findById(id).orElseThrow();
    a.setStatus(status);
    repo.save(a);
}
}