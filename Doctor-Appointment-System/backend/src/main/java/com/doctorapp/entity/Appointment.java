package com.doctorapp.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

@Entity @Data
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String appointmentTime;
    private String symptoms;
    private String status; // PENDING, CONFIRMED, CANCELLED

    @ManyToOne 
    @JoinColumn(name = "patient_id")
    private User patient;

    @ManyToOne 
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;
}