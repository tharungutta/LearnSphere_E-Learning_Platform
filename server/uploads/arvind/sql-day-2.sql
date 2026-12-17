USE cdg_hyd_jfs_059;

SHOW DATABASES;

SHOW TABLES;

DESCRIBE customers;

SHOW CREATE TABLE customers;

INSERT INTO 
	customers(customer_id, first_name, last_name) 
VALUES
	(101, 'Neha', 'Gupta');

INSERT INTO 
	customers(first_name, customer_id, last_name) 
VALUES
	('Akash', 102, 'Sharma');

INSERT INTO 
	customers(first_name, last_name) 
VALUES
	('Bharat', 'Sharma');

INSERT INTO 
	customers 
VALUES
	(104, 'Gaurav', 'Kapoor');

INSERT INTO 
	customers 
VALUES
	('Gaurav', 105, 'Kapoor');

INSERT INTO 
	customers(customer_id, first_name, last_name) 
VALUES
	(106, 'Akshat', 'Kumar'), 
    (107, 'Vani', 'Kapoor'), 
    (108, 'Chetan', 'Sharma');
    
UPDATE customers 
SET 
    last_name = 'Verma';
    
UPDATE customers 
SET 
    last_name = 'Sharma'
WHERE
    customer_id = 111;
    
UPDATE customers 
SET 
    last_name = 'Sharma'
WHERE
    first_name = 'Vani';
    
UPDATE customers 
SET 
    customer_id = 104,
    last_name = 'Gupta'
WHERE
    first_name = 'Bharat';
    
DELETE FROM customers;

DELETE FROM customers 
WHERE
    customer_id = 107;

SELECT 
    customer_id, 
    first_name, 
    last_name
FROM
    customers;