USE lifelink_db;

-- Blood Compatibility Matrix
INSERT INTO Blood_Compatibility (donor_blood, recipient_blood) VALUES
('O-', 'O-'), ('O-', 'O+'), ('O-', 'A-'), ('O-', 'A+'), ('O-', 'B-'), ('O-', 'B+'), ('O-', 'AB-'), ('O-', 'AB+'),
('O+', 'O+'), ('O+', 'A+'), ('O+', 'B+'), ('O+', 'AB+'),
('A-', 'A-'), ('A-', 'A+'), ('A-', 'AB-'), ('A-', 'AB+'),
('A+', 'A+'), ('A+', 'AB+'),
('B-', 'B-'), ('B-', 'B+'), ('B-', 'AB-'), ('B-', 'AB+'),
('B+', 'B+'), ('B+', 'AB+'),
('AB-', 'AB-'), ('AB-', 'AB+'),
('AB+', 'AB+');

-- Hospitals
INSERT INTO Hospitals (hospital_name, city, contact_number) VALUES
('Manipal Hospital', 'Bengaluru', '080-2502-3222'),
('Apollo Hospitals', 'Chennai', '044-2829-0200'),
('AIIMS', 'Delhi', '011-2658-8500'),
('Fortis Hospital', 'Mumbai', '022-4365-4365'),
('Narayana Health', 'Bengaluru', '080-7122-2222'),
('CMC Vellore', 'Vellore', '0416-228-1000');

-- Users
-- Using a bcrypt hash for "admin123"
INSERT INTO Users (username, password_hash, role, hospital_id) VALUES
('admin', '$2b$10$peU.240Ohgox0t8kK..qtOqEpE5AVdKtkUrGq3opX79BaLCUTQrkC', 'Admin', NULL),
('hospital_blr', '$2b$10$peU.240Ohgox0t8kK..qtOqEpE5AVdKtkUrGq3opX79BaLCUTQrkC', 'Hospital', 1);

-- Donors
INSERT INTO Donors (donor_name, age, gender, blood_group, organ_type, city, medical_status, availability, hospital_id) VALUES
('Rajesh Kumar', 35, 'M', 'O+', 'Kidney', 'Bengaluru', 'Healthy', 'Available', 1),
('Priya Sharma', 28, 'F', 'A+', 'Liver', 'Delhi', 'Non-smoker, clear history', 'Available', 3),
('Amit Patel', 45, 'M', 'B+', 'Heart', 'Mumbai', 'Fatal brain injury', 'Available', 4),
('Sneha Reddy', 30, 'F', 'O-', 'Cornea', 'Chennai', 'Healthy', 'Available', 2),
('Vikram Singh', 50, 'M', 'AB+', 'Kidney', 'Vellore', 'Mild hypertension', 'Available', 6),
('Kavita Rao', 40, 'F', 'A-', 'Lungs', 'Bengaluru', 'Deceased donor', 'Available', 5),
('Rohan Desai', 22, 'M', 'B-', 'Liver', 'Mumbai', 'Healthy, volunteer', 'Available', 4),
('Meera Menon', 33, 'F', 'O+', 'Kidney', 'Chennai', 'Good health', 'Available', 2);

-- Patients
INSERT INTO Patients (patient_name, age, blood_group, required_organ, urgency_level, city, waiting_since, status, hospital_id) VALUES
('Suresh Iyer', 55, 'A+', 'Liver', 5, 'Chennai', '2023-11-01', 'Waiting', 2),
('Neha Gupta', 29, 'O+', 'Kidney', 4, 'Delhi', '2024-01-15', 'Waiting', 3),
('Anil Verma', 60, 'B+', 'Heart', 5, 'Mumbai', '2024-03-10', 'Waiting', 4),
('Pooja Hegde', 35, 'A-', 'Lungs', 3, 'Bengaluru', '2023-12-05', 'Waiting', 5),
('Rahul Nair', 42, 'AB+', 'Kidney', 2, 'Vellore', '2024-04-20', 'Waiting', 6),
('Anita Joshi', 50, 'O-', 'Liver', 5, 'Bengaluru', '2024-02-28', 'Waiting', 1);

-- Audit Logs (Manual Seed for presentation)
INSERT INTO Audit_Logs (table_name, record_id, action, old_values, new_values, changed_at) VALUES
('Donors', 1, 'INSERT', NULL, '{"donor_name":"Rajan Mehta","organ_type":"Kidney","blood_group":"O+","availability":"Available"}', NOW() - INTERVAL 5 DAY),
('Donors', 2, 'INSERT', NULL, '{"donor_name":"Priya Suresh","organ_type":"Liver","blood_group":"A+","availability":"Available"}', NOW() - INTERVAL 4 DAY),
('Patients', 1, 'INSERT', NULL, '{"patient_name":"Arjun Nair","required_organ":"Kidney","urgency_level":5,"status":"Waiting"}', NOW() - INTERVAL 4 DAY),
('Donors', 3, 'UPDATE', '{"availability":"Available"}', '{"availability":"Matched"}', NOW() - INTERVAL 3 DAY),
('Patients', 2, 'UPDATE', '{"status":"Waiting"}', '{"status":"Matched"}', NOW() - INTERVAL 3 DAY),
('Matches', 1, 'INSERT', NULL, '{"match_id":1,"donor_id":3,"match_score":95.00,"clinical_status":"Pending Approval"}', NOW() - INTERVAL 3 DAY),
('Donors', 4, 'INSERT', NULL, '{"donor_name":"Kavitha Rao","organ_type":"Heart","blood_group":"B+","availability":"Available"}', NOW() - INTERVAL 2 DAY),
('Patients', 3, 'INSERT', NULL, '{"patient_name":"Suresh Kumar","required_organ":"Liver","urgency_level":4,"status":"Waiting"}', NOW() - INTERVAL 2 DAY),
('Matches', 2, 'UPDATE', '{"clinical_status":"Pending Approval"}', '{"clinical_status":"Approved"}', NOW() - INTERVAL 1 DAY),
('Patients', 4, 'UPDATE', '{"status":"Matched"}', '{"status":"Transplanted"}', NOW() - INTERVAL 1 DAY),
('Donors', 5, 'DELETE', '{"donor_name":"Test Entry","organ_type":"Lungs"}', NULL, NOW() - INTERVAL 12 HOUR),
('Hospitals', 1, 'UPDATE', '{"transplant_count":0}', '{"transplant_count":1}', NOW() - INTERVAL 6 HOUR);