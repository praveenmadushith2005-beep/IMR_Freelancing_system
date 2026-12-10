-- AI Freelancing Platform
-- Database Schema
-- Member 02 - Database Implementation

CREATE DATABASE IF NOT EXISTS ai_freelancing_platform;

USE ai_freelancing_platform;

-- ADMIN Table

CREATE TABLE ADMIN (
    Admin_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Role VARCHAR(50) NOT NULL
);

-- FREELANCER Table

CREATE TABLE FREELANCER (
    Freelancer_ID INT AUTO_INCREMENT PRIMARY KEY,
    Managed_By_Admin_ID INT NOT NULL,
    Full_Name VARCHAR(100) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Bio TEXT,
    Hourly_Rate DECIMAL(10,2),
    Experience_Years INT,
    Profile_Status VARCHAR(30) DEFAULT 'Pending',
    Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (Managed_By_Admin_ID)
        REFERENCES ADMIN(Admin_ID),

    CHECK (Hourly_Rate >= 0),
    CHECK (Experience_Years >= 0)
);
CREATE TABLE CLIENT (
    Client_ID INT AUTO_INCREMENT PRIMARY KEY,
    Managed_By_Admin_ID INT NOT NULL,
    Full_Name VARCHAR(100) NOT NULL,
    Organization_Name VARCHAR(150),
    Email VARCHAR(150) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Contact_Number VARCHAR(20),
    Country VARCHAR(100),
    Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (Managed_By_Admin_ID)
        REFERENCES ADMIN(Admin_ID)
);

CREATE TABLE AI_SKILL (
    Skill_ID INT AUTO_INCREMENT PRIMARY KEY,
    Created_By_Admin_ID INT NOT NULL,
    Skill_Name VARCHAR(100) NOT NULL,
    Category VARCHAR(100) NOT NULL,
    Description TEXT,

    FOREIGN KEY (Created_By_Admin_ID)
        REFERENCES ADMIN(Admin_ID),

    UNIQUE (Skill_Name)
);

CREATE TABLE AI_SERVICE (
    Service_ID INT AUTO_INCREMENT PRIMARY KEY,
    Freelancer_ID INT NOT NULL,
    Skill_ID INT NOT NULL,
    Service_Title VARCHAR(150) NOT NULL,
    Description TEXT,
    Base_Price DECIMAL(10,2) NOT NULL,
    Delivery_Days INT NOT NULL,

    FOREIGN KEY (Freelancer_ID)
        REFERENCES FREELANCER(Freelancer_ID),

    FOREIGN KEY (Skill_ID)
        REFERENCES AI_SKILL(Skill_ID),

    CHECK (Base_Price > 0),
    CHECK (Delivery_Days > 0)
);

CREATE TABLE FREELANCER_SKILL (
    Freelancer_ID INT NOT NULL,
    Skill_ID INT NOT NULL,
    Proficiency_Level VARCHAR(30) NOT NULL,

    PRIMARY KEY (Freelancer_ID, Skill_ID),

    FOREIGN KEY (Freelancer_ID)
        REFERENCES FREELANCER(Freelancer_ID),

    FOREIGN KEY (Skill_ID)
        REFERENCES AI_SKILL(Skill_ID),

    CHECK (Proficiency_Level IN (
        'Beginner',
        'Intermediate',
        'Advanced',
        'Expert'
    ))
);

CREATE TABLE PROJECT (
    Project_ID INT AUTO_INCREMENT PRIMARY KEY,
    Client_ID INT NOT NULL,
    Title VARCHAR(150) NOT NULL,
    Description TEXT,
    Budget DECIMAL(12,2) NOT NULL,
    Deadline DATE NOT NULL,
    Status VARCHAR(30) NOT NULL DEFAULT 'Open',
    Posted_Date DATE NOT NULL,

    FOREIGN KEY (Client_ID)
        REFERENCES CLIENT(Client_ID),

    CHECK (Budget > 0),

    CHECK (Deadline >= Posted_Date),

    CHECK (Status IN (
        'Open',
        'Assigned',
        'In Progress',
        'Completed',
        'Cancelled'
    ))
);

CREATE TABLE PROJECT_REQUIREMENT (
    Project_ID INT NOT NULL,
    Skill_ID INT NOT NULL,
    Requirement_Details TEXT,

    PRIMARY KEY (Project_ID, Skill_ID),

    FOREIGN KEY (Project_ID)
        REFERENCES PROJECT(Project_ID),

    FOREIGN KEY (Skill_ID)
        REFERENCES AI_SKILL(Skill_ID)
);

CREATE TABLE PROPOSAL (
    Proposal_ID INT AUTO_INCREMENT PRIMARY KEY,
    Project_ID INT NOT NULL,
    Freelancer_ID INT NOT NULL,
    Cover_Letter TEXT,
    Bid_Amount DECIMAL(12,2) NOT NULL,
    Estimated_Days INT NOT NULL,
    Proposal_Status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    Submitted_Date DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (Project_ID)
        REFERENCES PROJECT(Project_ID),

    FOREIGN KEY (Freelancer_ID)
        REFERENCES FREELANCER(Freelancer_ID),

    UNIQUE (Project_ID, Freelancer_ID),

    UNIQUE (Proposal_ID, Project_ID, Freelancer_ID),

    CHECK (Bid_Amount > 0),

    CHECK (Estimated_Days > 0),

    CHECK (Proposal_Status IN (
        'Pending',
        'Accepted',
        'Rejected',
        'Withdrawn'
    ))
);

CREATE TABLE PROJECT_ASSIGNMENT (
    Assignment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Project_ID INT NOT NULL UNIQUE,
    Freelancer_ID INT NOT NULL,
    Proposal_ID INT NOT NULL UNIQUE,
    Start_Date DATE NOT NULL,
    End_Date DATE,
    Assignment_Status VARCHAR(30) NOT NULL DEFAULT 'Assigned',

    FOREIGN KEY (Project_ID)
        REFERENCES PROJECT(Project_ID),

    FOREIGN KEY (Freelancer_ID)
        REFERENCES FREELANCER(Freelancer_ID),

    FOREIGN KEY (Proposal_ID, Project_ID, Freelancer_ID)
        REFERENCES PROPOSAL(
            Proposal_ID,
            Project_ID,
            Freelancer_ID
        ),

    CHECK (End_Date IS NULL OR End_Date >= Start_Date),

    CHECK (Assignment_Status IN (
        'Assigned',
        'In Progress',
        'Completed',
        'Cancelled'
    ))
);

CREATE TABLE PAYMENT (
    Payment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Assignment_ID INT NOT NULL,
    Amount DECIMAL(12,2) NOT NULL,
    Payment_Method VARCHAR(50) NOT NULL,
    Payment_Status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    Payment_Date DATETIME,

    FOREIGN KEY (Assignment_ID)
        REFERENCES PROJECT_ASSIGNMENT(Assignment_ID),

    CHECK (Amount > 0),

    CHECK (Payment_Method IN (
        'Bank Transfer',
        'Credit Card',
        'Debit Card',
        'PayPal'
    )),

    CHECK (Payment_Status IN (
        'Pending',
        'Completed',
        'Failed',
        'Refunded'
    ))
);

CREATE TABLE REVIEW (
    Review_ID INT AUTO_INCREMENT PRIMARY KEY,
    Assignment_ID INT NOT NULL,
    Reviewer_Type VARCHAR(20) NOT NULL,
    Rating INT NOT NULL,
    Comment TEXT,
    Review_Date DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (Assignment_ID)
        REFERENCES PROJECT_ASSIGNMENT(Assignment_ID),

    UNIQUE (Assignment_ID, Reviewer_Type),

    CHECK (Rating BETWEEN 1 AND 5),

    CHECK (Reviewer_Type IN (
        'Client',
        'Freelancer'
    ))
);
