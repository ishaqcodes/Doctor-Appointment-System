package com.doctorapp.repository;
import java.util.Optional; // Missing Import Fixed

import org.springframework.data.jpa.repository.JpaRepository;

import com.doctorapp.entity.Prescription;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    Optional<Prescription> findByAppointmentId(Long appointmentId);
}