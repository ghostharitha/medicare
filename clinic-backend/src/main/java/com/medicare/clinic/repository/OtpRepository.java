package com.medicare.clinic.repository;

import com.medicare.clinic.entity.OtpLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OtpRepository extends JpaRepository<OtpLog, Long> {

    Optional<OtpLog> findTopByPhoneAndPurposeAndUsedFalseOrderByCreatedAtDesc(String phone, String purpose);

    List<OtpLog> findAllByPhoneAndPurpose(String phone, String purpose);
}
