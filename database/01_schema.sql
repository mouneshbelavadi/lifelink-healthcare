CREATE DATABASE IF NOT EXISTS lifelink_db;
USE lifelink_db;

CREATE TABLE Hospitals (
    hospital_id INT AUTO_INCREMENT PRIMARY KEY,
    hospital_name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    contact_number VARCHAR(50),
    transplant_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Hospital') NOT NULL,
    hospital_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospital_id) REFERENCES Hospitals(hospital_id) ON DELETE SET NULL
);

CREATE TABLE Donors (
    donor_id INT AUTO_INCREMENT PRIMARY KEY,
    donor_name VARCHAR(255) NOT NULL,
    age INT CHECK (age BETWEEN 18 AND 80),
    gender ENUM('M', 'F', 'Other') NOT NULL,
    blood_group ENUM('O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-') NOT NULL,
    organ_type VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    medical_status TEXT,
    availability ENUM('Available', 'Matched', 'Procured') DEFAULT 'Available',
    hospital_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hospital_id) REFERENCES Hospitals(hospital_id) ON DELETE RESTRICT
);

CREATE TABLE Patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_name VARCHAR(255) NOT NULL,
    age INT NOT NULL,
    blood_group ENUM('O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-') NOT NULL,
    required_organ VARCHAR(100) NOT NULL,
    urgency_level INT CHECK (urgency_level BETWEEN 1 AND 5),
    city VARCHAR(100) NOT NULL,
    waiting_since DATE,
    status ENUM('Waiting', 'Matched', 'Transplanted') DEFAULT 'Waiting',
    hospital_id INT,
    FOREIGN KEY (hospital_id) REFERENCES Hospitals(hospital_id) ON DELETE RESTRICT
);

CREATE TABLE Organ_Requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Pending', 'Matched', 'Approved', 'Rejected') DEFAULT 'Pending',
    FOREIGN KEY (patient_id) REFERENCES Patients(patient_id) ON DELETE CASCADE
);

CREATE TABLE Matches (
    match_id INT AUTO_INCREMENT PRIMARY KEY,
    request_id INT,
    donor_id INT,
    match_score DECIMAL(5,2),
    match_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    clinical_status ENUM('Pending Approval', 'Approved', 'Completed', 'Rejected') DEFAULT 'Pending Approval',
    viability_hours INT DEFAULT 24,
    FOREIGN KEY (request_id) REFERENCES Organ_Requests(request_id) ON DELETE RESTRICT,
    FOREIGN KEY (donor_id) REFERENCES Donors(donor_id) ON DELETE RESTRICT
);

CREATE TABLE Blood_Compatibility (
    donor_blood VARCHAR(3) NOT NULL,
    recipient_blood VARCHAR(3) NOT NULL,
    PRIMARY KEY (donor_blood, recipient_blood)
);

CREATE TABLE Audit_Logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON NULL,
    new_values JSON NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
