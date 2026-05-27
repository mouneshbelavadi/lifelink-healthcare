USE lifelink_db;

CREATE INDEX idx_donors_match ON Donors(blood_group, organ_type, availability);
CREATE INDEX idx_patients_queue ON Patients(required_organ, status, urgency_level, waiting_since);
CREATE INDEX idx_audit_recent ON Audit_Logs(changed_at DESC);
