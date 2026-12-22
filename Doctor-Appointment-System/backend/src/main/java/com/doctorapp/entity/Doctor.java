package com.doctorapp.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Entity @Data @Table(name = "doctors")
public class Doctor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String specialization;
    private String qualification;
    private Double consultationFee;
    private String clinicAddress;
    private String availabilityStatus;

    @OneToOne(fetch = FetchType.EAGER) // Isse Doctor ke saath User details hamesha aayengi
    @JoinColumn(name = "user_id")
    private User user;
}