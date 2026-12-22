package com.doctorapp.entity;
import jakarta.persistence.*;
import lombok.Data;

@Entity @Data
public class Prescription {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(length = 5000) // Bada text store karne ke liye
    private String medicines;
    
    @Column(length = 5000)
    private String advice;
    
    private String dateGenerated;

    @OneToOne
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;
}