package com.doctorapp.controller;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.doctorapp.entity.User;
import com.doctorapp.repository.UserRepository;

@RestController @RequestMapping("/api/users") @CrossOrigin("*")
public class UserController {
    @Autowired private UserRepository repo;

    @PostMapping("/register") 
    public User register(@RequestBody User u) { return repo.save(u); }

    @PostMapping("/login") 
    public ResponseEntity<?> login(@RequestBody User u) {
        return repo.findByEmail(u.getEmail())
            .filter(db -> db.getPassword().equals(u.getPassword()))
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.status(401).build());
    }
}