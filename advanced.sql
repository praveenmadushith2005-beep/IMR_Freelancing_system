-- AI Freelancing Platform
-- Advanced SQL: Triggers, User Defined Functions, Views, Stored Procedures
-- Member 03 - Advanced SQL

USE ai_freelancing_platform;

-- Drop existing objects so the script can be re-run safely
DROP TRIGGER IF EXISTS trg_before_proposal_insert;
DROP TRIGGER IF EXISTS trg_after_assignment_insert;
DROP FUNCTION IF EXISTS fn_freelancer_avg_rating;
DROP FUNCTION IF EXISTS fn_freelancer_total_earnings;
DROP VIEW IF EXISTS vw_open_projects;
DROP VIEW IF EXISTS vw_freelancer_performance;
DROP PROCEDURE IF EXISTS sp_submit_proposal;
DROP PROCEDURE IF EXISTS sp_assign_project;

DELIMITER //

-- ============================================================
-- TRIGGERS (2)
-- ============================================================

-- Trigger 1: Block proposals on projects that are not 'Open'
CREATE TRIGGER trg_before_proposal_insert
BEFORE INSERT ON PROPOSAL
FOR EACH ROW
BEGIN
    DECLARE v_status VARCHAR(30);

    SELECT Status INTO v_status
    FROM PROJECT
    WHERE Project_ID = NEW.Project_ID;

    IF v_status IS NULL OR v_status <> 'Open' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Proposals can only be submitted to Open projects';
    END IF;
END //

-- Trigger 2: When a project is assigned, update the project status,
-- accept the chosen proposal and reject all other pending proposals
CREATE TRIGGER trg_after_assignment_insert
AFTER INSERT ON PROJECT_ASSIGNMENT
FOR EACH ROW
BEGIN
    UPDATE PROJECT
    SET Status = 'Assigned'
    WHERE Project_ID = NEW.Project_ID;

    UPDATE PROPOSAL
    SET Proposal_Status = 'Accepted'
    WHERE Proposal_ID = NEW.Proposal_ID;

    UPDATE PROPOSAL
    SET Proposal_Status = 'Rejected'
    WHERE Project_ID = NEW.Project_ID
      AND Proposal_ID <> NEW.Proposal_ID
      AND Proposal_Status = 'Pending';
END //

-- ============================================================
-- USER DEFINED FUNCTIONS (2)
-- ============================================================

-- Function 1: Average rating a freelancer received from clients (0 if none)
CREATE FUNCTION fn_freelancer_avg_rating(p_freelancer_id INT)
RETURNS DECIMAL(3,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_avg DECIMAL(3,2);

    SELECT AVG(r.Rating) INTO v_avg
    FROM REVIEW r
    JOIN PROJECT_ASSIGNMENT pa ON r.Assignment_ID = pa.Assignment_ID
    WHERE pa.Freelancer_ID = p_freelancer_id
      AND r.Reviewer_Type = 'Client';

    RETURN IFNULL(v_avg, 0.00);
END //

-- Function 2: Total completed payments earned by a freelancer (0 if none)
CREATE FUNCTION fn_freelancer_total_earnings(p_freelancer_id INT)
RETURNS DECIMAL(12,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_total DECIMAL(12,2);

    SELECT SUM(p.Amount) INTO v_total
    FROM PAYMENT p
    JOIN PROJECT_ASSIGNMENT pa ON p.Assignment_ID = pa.Assignment_ID
    WHERE pa.Freelancer_ID = p_freelancer_id
      AND p.Payment_Status = 'Completed';

    RETURN IFNULL(v_total, 0.00);
END //

-- ============================================================
-- STORED PROCEDURES (2)
-- ============================================================

-- Procedure 1: Submit a proposal for a project
-- (trigger trg_before_proposal_insert checks the project is Open)
CREATE PROCEDURE sp_submit_proposal(
    IN p_project_id INT,
    IN p_freelancer_id INT,
    IN p_cover_letter TEXT,
    IN p_bid_amount DECIMAL(12,2),
    IN p_estimated_days INT
)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM FREELANCER WHERE Freelancer_ID = p_freelancer_id) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Freelancer does not exist';
    END IF;

    INSERT INTO PROPOSAL
        (Project_ID, Freelancer_ID, Cover_Letter, Bid_Amount, Estimated_Days)
    VALUES
        (p_project_id, p_freelancer_id, p_cover_letter, p_bid_amount, p_estimated_days);

    SELECT LAST_INSERT_ID() AS New_Proposal_ID;
END //

-- Procedure 2: Assign a project to the freelancer of a chosen proposal
-- (trigger trg_after_assignment_insert updates project and proposal statuses)
CREATE PROCEDURE sp_assign_project(
    IN p_proposal_id INT,
    IN p_start_date DATE
)
BEGIN
    DECLARE v_project_id INT;
    DECLARE v_freelancer_id INT;
    DECLARE v_status VARCHAR(30);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    SELECT Project_ID, Freelancer_ID, Proposal_Status
    INTO v_project_id, v_freelancer_id, v_status
    FROM PROPOSAL
    WHERE Proposal_ID = p_proposal_id;

    IF v_project_id IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Proposal does not exist';
    END IF;

    IF v_status <> 'Pending' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Only Pending proposals can be assigned';
    END IF;

    START TRANSACTION;

    INSERT INTO PROJECT_ASSIGNMENT
        (Project_ID, Freelancer_ID, Proposal_ID, Start_Date)
    VALUES
        (v_project_id, v_freelancer_id, p_proposal_id, p_start_date);

    COMMIT;

    SELECT LAST_INSERT_ID() AS New_Assignment_ID;
END //

DELIMITER ;

-- ============================================================
-- VIEWS (2)
-- ============================================================

-- View 1: Open projects with client details and number of proposals received
CREATE VIEW vw_open_projects AS
SELECT
    p.Project_ID,
    p.Title,
    p.Budget,
    p.Deadline,
    c.Full_Name AS Client_Name,
    c.Organization_Name,
    COUNT(pr.Proposal_ID) AS Total_Proposals
FROM PROJECT p
JOIN CLIENT c ON p.Client_ID = c.Client_ID
LEFT JOIN PROPOSAL pr ON p.Project_ID = pr.Project_ID
WHERE p.Status = 'Open'
GROUP BY p.Project_ID, p.Title, p.Budget, p.Deadline,
         c.Full_Name, c.Organization_Name;

-- View 2: Freelancer performance summary
CREATE VIEW vw_freelancer_performance AS
SELECT
    f.Freelancer_ID,
    f.Full_Name,
    f.Experience_Years,
    COUNT(DISTINCT CASE WHEN pa.Assignment_Status = 'Completed'
                        THEN pa.Assignment_ID END) AS Completed_Projects,
    fn_freelancer_avg_rating(f.Freelancer_ID) AS Avg_Rating,
    fn_freelancer_total_earnings(f.Freelancer_ID) AS Total_Earnings
FROM FREELANCER f
LEFT JOIN PROJECT_ASSIGNMENT pa ON f.Freelancer_ID = pa.Freelancer_ID
GROUP BY f.Freelancer_ID, f.Full_Name, f.Experience_Years;
