USE lifelink_db;

DELIMITER //

CREATE TRIGGER after_donor_insert
AFTER INSERT ON Donors
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Logs (table_name, record_id, action, new_values)
    VALUES (
        'Donors', 
        NEW.donor_id, 
        'INSERT', 
        JSON_OBJECT(
            'donor_name', NEW.donor_name,
            'blood_group', NEW.blood_group,
            'organ_type', NEW.organ_type,
            'availability', NEW.availability
        )
    );
END//

CREATE TRIGGER after_donor_update
AFTER UPDATE ON Donors
FOR EACH ROW
BEGIN
    IF OLD.availability != NEW.availability THEN
        INSERT INTO Audit_Logs (table_name, record_id, action, old_values, new_values)
        VALUES (
            'Donors', 
            NEW.donor_id, 
            'UPDATE', 
            JSON_OBJECT('availability', OLD.availability),
            JSON_OBJECT('availability', NEW.availability)
        );
    END IF;
END//

CREATE TRIGGER after_patient_update
AFTER UPDATE ON Patients
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO Audit_Logs (table_name, record_id, action, old_values, new_values)
        VALUES (
            'Patients', 
            NEW.patient_id, 
            'UPDATE', 
            JSON_OBJECT('status', OLD.status),
            JSON_OBJECT('status', NEW.status)
        );
    END IF;
END//

CREATE TRIGGER after_match_insert
AFTER INSERT ON Matches
FOR EACH ROW
BEGIN
    UPDATE Donors SET availability = 'Matched' WHERE donor_id = NEW.donor_id;
    
    INSERT INTO Audit_Logs (table_name, record_id, action, new_values)
    VALUES (
        'Matches', 
        NEW.match_id, 
        'INSERT', 
        JSON_OBJECT(
            'request_id', NEW.request_id,
            'donor_id', NEW.donor_id,
            'clinical_status', NEW.clinical_status
        )
    );
END//

DELIMITER ;
