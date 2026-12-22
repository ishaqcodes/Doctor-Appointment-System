package com.doctorapp.dto;

import lombok.Data;

@Data // Agar Lombok nahi hai toh Getters/Setters generate kar lena
public class UserDTO {
    private String name;
    private String email;
    private String password;
    private String phoneNumber;
    private String role; // PATIENT or DOCTOR

    // Doctor specific fields
    private String specialization;
    private String qualification;
    private Double consultationFee;
    private String clinicAddress;
}