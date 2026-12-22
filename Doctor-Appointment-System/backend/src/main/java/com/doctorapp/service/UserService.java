package com.doctorapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.doctorapp.dto.UserDTO;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.User;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.UserRepository;

@Service
public class UserService {
    @Autowired private UserRepository userRepository;
    @Autowired private DoctorRepository doctorRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Transactional
    public User registerUser(UserDTO dto) {
        if(userRepository.findByEmail(dto.getEmail()).isPresent()) 
            throw new RuntimeException("Email already registered!");

        // 1. Save Base User
        User user = new User();
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setRole(dto.getRole());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        User savedUser = userRepository.save(user);

        // 2. If Doctor, Save Clinical Details
        if ("DOCTOR".equalsIgnoreCase(dto.getRole())) {
            Doctor d = new Doctor();
            d.setUser(savedUser);
            d.setSpecialization(dto.getSpecialization());
            d.setQualification(dto.getQualification());
            d.setClinicAddress(dto.getClinicAddress());
            d.setConsultationFee(dto.getConsultationFee() != null ? dto.getConsultationFee() : 0.0);
            d.setAvailabilityStatus("Available");
            doctorRepository.save(d);
        }
        return savedUser;
    }

    public User loginUser(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!passwordEncoder.matches(password, user.getPassword())) 
            throw new RuntimeException("Invalid credentials");
            
        return user;
    }
}