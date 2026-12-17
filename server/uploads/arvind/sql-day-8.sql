USE cdg_hyd_jfs_059;

DROP TABLE employees;
DROP TABLE parking_spaces;

CREATE TABLE parking_spaces (
    parking_space_id INT PRIMARY KEY,
    slot_number INT UNIQUE NOT NULL,
    basement_level INT NOT NULL
);

CREATE TABLE employees (
    employee_id INT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    parking_space_id INT,
    FOREIGN KEY (parking_space_id) REFERENCES parking_spaces (parking_space_id)
);

CREATE TABLE parking_spaces (
    parking_space_id INT,
    slot_number INT NOT NULL,
    basement_level INT NOT NULL,
    CONSTRAINT `pk_parking_spaces_parking_space_id` PRIMARY KEY(parking_space_id),
    CONSTRAINT `uq_parking_spaces_slot_number` UNIQUE(slot_number),
    CONSTRAINT `chk_parking_spaces_slot_number` CHECK (slot_number > 1000 AND slot_number < 1006)
);

CREATE TABLE employees (
    employee_id INT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    parking_space_id INT,
    CONSTRAINT `pk_employees_employee_id` PRIMARY KEY(employee_id),
    CONSTRAINT `fk_employees_parking_space_id` FOREIGN KEY (parking_space_id) REFERENCES parking_spaces (parking_space_id)
);

CREATE TABLE parking_spaces (
    parking_space_id INT AUTO_INCREMENT,
    slot_number INT NOT NULL,
    basement_level INT NOT NULL,
    CONSTRAINT `pk_parking_spaces_parking_space_id` PRIMARY KEY(parking_space_id),
    CONSTRAINT `uq_parking_spaces_slot_number` UNIQUE(slot_number)
    -- CONSTRAINT `chk_parking_spaces_slot_number` CHECK (slot_number > 1000 AND slot_number < 1006)
);

-- MODIFYING THE TABLE STRUCTURE TO DEFINE THE START VALUE FOR AUTO_INCREMENT COLUMN
ALTER TABLE parking_spaces AUTO_INCREMENT = 5001;

CREATE TABLE employees (
    employee_id INT AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    parking_space_id INT,
    CONSTRAINT `pk_employees_employee_id` PRIMARY KEY(employee_id),
    CONSTRAINT `fk_employees_parking_space_id` FOREIGN KEY (parking_space_id) REFERENCES parking_spaces (parking_space_id)
);

ALTER TABLE employees AUTO_INCREMENT = 9001;

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (201, 1001, 1), (202, 1002, 1), (203, 1003, 1), (204, 1004, 1), (205, 1005, 1);

INSERT INTO parking_spaces (slot_number, basement_level)
VALUES (1006, 2), (1007, 2), (1008, 2), (1009, 2), (1010, 2);

TRUNCATE TABLE parking_spaces;



INSERT INTO parking_spaces (slot_number, basement_level)
VALUES (1001, 1), (1002, 1), (1003, 1), (1004, 1), (1005, 1);
INSERT INTO parking_spaces (slot_number, basement_level)
VALUES (1006, 2), (1007, 2), (1008, 2), (1009, 2), (1010, 2);
INSERT INTO parking_spaces (slot_number, basement_level)
VALUES (1011, 3), (1012, 3), (1013, 3), (1014, 3), (1015, 3);

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (206, 1000, 1);
INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (206, 1006, 1);

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (201, 1002, 1);
INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (202, 1001, 1);

INSERT INTO parking_spaces (parking_space_id, slot_number, basement_level)
VALUES (211, 3001, 3), (212, 3002, 3), (213, 3003, 3), (214, 3004, 3), (215, 3005, 3);

-- 6 EMPLOYEES WITH PARKING SPACE
INSERT INTO employees (first_name, last_name, parking_space_id)
VALUES ('Akshat', 'Kumar', 5005), ('Neha', 'Gupta', 5004),
	   ('Ravi', 'Kumar', 5010), ('Neha', 'Gupta', 5009),
       ('Ravi', 'Kumar', 5015), ('Varsha', 'Gupta', 5014);
-- 4 EMPLOYEES WITHOUT PARKING SPACE
INSERT INTO employees (first_name, last_name)
VALUES ('Gaurav', 'Kapoor'), ('Akansha', 'Jain'), ('Namrata', 'Kain'), ('Ankit', 'Verma');

-- EMPLOYEES WITH PARKING SPACES ALLOCATED (only matching records from both tables)
-- ALIAS
SELECT t1.employee_id, t1.first_name, t1.last_name, t2.slot_number, t2.basement_level
FROM employees AS `t1`
INNER JOIN parking_spaces AS `t2`
ON t1.parking_space_id = t2.parking_space_id;

SELECT employee_id, first_name, last_name, slot_number, basement_level
FROM employees
INNER JOIN parking_spaces
USING (parking_space_id);

-- ALL EMPLOYEES WITH AS WELL AS WITHOUT PARKING SPACES ALLOCATED (all records from left side and only matching records from right side)
SELECT t1.employee_id, t1.first_name, t1.last_name, t2.slot_number, t2.basement_level
FROM employees AS `t1`
-- LEFT JOIN parking_spaces AS `t2`
LEFT OUTER JOIN parking_spaces AS `t2`
ON t1.parking_space_id = t2.parking_space_id;

-- EMPLOYEES WITH PARKING SPACES ALLOCATED AND UNALLOCATED PARKING SPACES(matching records from left side and all records from right side)
SELECT t1.employee_id, t1.first_name, t1.last_name, t2.slot_number, t2.basement_level
FROM employees AS `t1`
-- RIGHT JOIN parking_spaces AS `t2`
RIGHT OUTER JOIN parking_spaces AS `t2`
ON t1.parking_space_id = t2.parking_space_id;

DROP TABLE burgers;
CREATE TABLE burgers (
    burger_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100)
);

INSERT INTO burgers(name)
VALUES ('Gochujang Butter McSpicy Chicken Burger'),
	   ('Gochujang Butter McSpicy Paneer Burger'),
       ('McVeggie Burger'),
       ('McChicken Burger');
       
CREATE TABLE beverages (
    beverage_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100)
);

INSERT INTO beverages(name)
VALUES ('Mint Lime Cooler'),
	   ('Classic Coffee Regular with French Vanilla'),
       ('Cappuccino Small with Hazelnut'),
       ('Berry Lemonade Regular');