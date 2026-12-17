USE cdg_hyd_jfs_059;

-- ONE-TO-ONE (MANDATORY)
DROP TABLE passports;
DROP TABLE persons;

CREATE TABLE persons (
    person_id INT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    last_name VARCHAR(100) NOT NULL,
    gender CHAR(1) NOT NULL CHECK (gender IN ('M' , 'F')),
    date_of_birth DATE NOT NULL
);

CREATE TABLE passports (
    passport_id INT PRIMARY KEY,
    passport_number CHAR(6) NOT NULL,
    date_of_issue DATE NOT NULL,
    date_of_expiry DATE NOT NULL,
    type CHAR(1) NOT NULL CHECK (type IN ('P' , 'S', 'D')),
    person_id INT,
    FOREIGN KEY (person_id)
        REFERENCES persons (person_id)
);

CREATE TABLE passports (
    passport_id INT PRIMARY KEY,
    passport_number CHAR(6) NOT NULL,
    date_of_issue DATE NOT NULL,
    date_of_expiry DATE NOT NULL,
    type CHAR(1) NOT NULL CHECK (type IN ('P' , 'S', 'D')),
    person_id INT UNIQUE NOT NULL,
    FOREIGN KEY (person_id)
        REFERENCES persons (person_id)
);

-- APPLICANT 1 DETAILS
INSERT INTO persons(person_id, first_name, middle_name, last_name, gender, date_of_birth)
VALUES (101, 'Akash', 'Singh', 'Chauhan', 'M', '1989-10-22');
INSERT INTO passports(passport_id, passport_number, date_of_issue, date_of_expiry, type, person_id)
VALUES (201, 'KH1234', '2026-11-24', '2036-11-23', 'P', 101);
    
-- APPLICANT 2 DETAILS
INSERT INTO persons(person_id, first_name, middle_name, last_name, gender, date_of_birth)
VALUES (102, 'Gaurav', NULL, 'Kapoor', 'M', '1988-05-10');
INSERT INTO passports(passport_id, passport_number, date_of_issue, date_of_expiry, type, person_id)
VALUES (202, 'AK5678', '2026-11-24', '2036-11-23', 'P', 102);
    
-- APPLICANT 3 DETAILS
INSERT INTO persons(person_id, first_name, middle_name, last_name, gender, date_of_birth)
VALUES (103, 'Bharat', NULL, 'Sharma', 'M', '1989-01-25');
    
-- APPLICANT 4 DETAILS
INSERT INTO persons(person_id, first_name, middle_name, last_name, gender, date_of_birth)
VALUES (104, 'Neha', NULL, 'Sharma', 'F', '1986-07-12');

INSERT INTO passports(passport_id, passport_number, date_of_issue, date_of_expiry, type, person_id)
VALUES (203, 'BH2233', '2026-11-24', '2036-11-23', 'P', NULL);

INSERT INTO passports(passport_id, passport_number, date_of_issue, date_of_expiry, type, person_id)
VALUES (204, 'JN9888', '2026-11-24', '2036-11-23', 'P', 102);

-- ONE-TO-ONE (OPTIONAL)
DROP TABLE employees;
DROP TABLE parking_spaces;

CREATE TABLE employees (
    employee_id INT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    parking_space_id INT,
    FOREIGN KEY (parking_space_id) REFERENCES parking_spaces (parking_space_id)
);

CREATE TABLE parking_spaces (
    parking_space_id INT PRIMARY KEY,
    slot_number INT UNIQUE NOT NULL,
    basement_level INT NOT NULL
);

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (201, 1001, 1), (202, 1002, 1), (203, 1003, 1), (204, 1004, 1), (205, 1005, 1);

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (206, 2001, 2), (207, 2002, 2), (208, 2003, 2), (209, 2004, 2), (210, 2005, 2);
	
INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (211, 3001, 3), (212, 3002, 3), (213, 3003, 3), (214, 3004, 3), (215, 3005, 3);

-- 6 EMPLOYEES WITH PARKING SPACE
INSERT INTO employees (employee_id, first_name, last_name, parking_space_id)
VALUES (101, 'Akshat', 'Kumar', 205), (103, 'Neha', 'Gupta', 204),
	   (105, 'Ravi', 'Kumar', 210), (107, 'Neha', 'Gupta', 209),
       (104, 'Ravi', 'Kumar', 215), (109, 'Varsha', 'Gupta', 214), (111, 'Himanshu', 'Gupta', 204);
-- 4 EMPLOYEES WITHOUT PARKING SPACE
INSERT INTO employees (employee_id, first_name, last_name)
VALUES (102, 'Gaurav', 'Kapoor'), (106, 'Akansha', 'Jain'), (108, 'Namrata', 'Kain'), (110, 'Ankit', 'Verma');

SELECT employee_id, first_name, last_name, slot_number, basement_level
FROM employees
JOIN parking_spaces
USING (parking_space_id);
