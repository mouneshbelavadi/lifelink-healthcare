DELIMITER //

CREATE PROCEDURE sp_confirm_match(
    IN p_patient_id INT, 
    IN p_donor_id INT, 
    IN p_score DECIMAL(5,2), 
    IN p_viability INT
)
BEGIN
    DECLARE exit handler for sqlexception
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    INSERT INTO Organ_Requests (patient_id, status) VALUES (p_patient_id, 'Matched');
    SET @req_id = LAST_INSERT_ID();
    
    INSERT INTO Matches (request_id, donor_id, match_score, viability_hours) 
    VALUES (@req_id, p_donor_id, p_score, p_viability);
    
    UPDATE Patients SET status='Matched' WHERE patient_id = p_patient_id;
    
    COMMIT;
END //

DELIMITER ;

CREATE OR REPLACE VIEW vw_active_matches AS
SELECT 
    m.match_id, 
    p.patient_name, 
    d.donor_name, 
    d.organ_type, 
    d.blood_group AS donor_blood, 
    p.blood_group AS patient_blood, 
    m.match_score, 
    m.clinical_status, 
    m.match_date, 
    m.viability_hours, 
    h.hospital_name
FROM Matches m
INNER JOIN Organ_Requests r ON m.request_id = r.request_id
INNER JOIN Patients p ON r.patient_id = p.patient_id
INNER JOIN Donors d ON m.donor_id = d.donor_id
LEFT JOIN Hospitals h ON d.hospital_id = h.hospital_id;

CREATE OR REPLACE VIEW vw_waiting_queue AS
SELECT 
    p.patient_id,
    p.patient_name,
    p.age,
    p.blood_group,
    p.required_organ,
    p.urgency_level,
    p.city,
    p.waiting_since,
    p.status,
    h.hospital_name,
    ((p.urgency_level * 10) + DATEDIFF(CURRENT_DATE, p.waiting_since)) AS priority_score
FROM Patients p
INNER JOIN Hospitals h ON p.hospital_id = h.hospital_id
WHERE p.status = 'Waiting';

CREATE OR REPLACE VIEW vw_hospital_stats AS
SELECT 
    h.hospital_id,
    h.hospital_name,
    COUNT(DISTINCT d.donor_id) AS total_donors,
    COUNT(DISTINCT m.match_id) AS total_matches
FROM Hospitals h
LEFT JOIN Donors d ON h.hospital_id = d.hospital_id
LEFT JOIN Matches m ON d.donor_id = m.donor_id
GROUP BY h.hospital_id, h.hospital_name;
