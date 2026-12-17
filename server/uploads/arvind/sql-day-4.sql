USE cdg_hyd_jfs_059;

DROP TABLE customers;

CREATE TABLE customers (
    customer_id INT,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    gender CHAR(1),
    date_of_birth DATE,
    email_address VARCHAR(200),
    mobile_number CHAR(10)
);

CREATE TABLE customers (
    customer_id INT UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    gender CHAR(1) NOT NULL CHECK (gender IN ('M' , 'F')),
    date_of_birth DATE,
    email_address VARCHAR(200) UNIQUE,
    mobile_number CHAR(10) UNIQUE NOT NULL CHECK (CHAR_LENGTH(mobile_number) = 10)
);

-- RECORD 1
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(101, 'Neha', 'Gupta', 'F', '1990-12-31', 'nehagupta@gmail.com', '9988998899');

-- RECORD 2    
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(102, 'Ankit', 'Verma', 'M', '1990-12-31', 'ankitverma@gmail.com', '8899889988');
    
-- RECORD 3
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(102, 'Varsha', 'Gupta', 'F', '1990-12-31', 'varshagupta@gmail.com', '9977997799');

INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(103, 'Varsha', 'Gupta', 'F', '1990-12-31', 'varshagupta@gmail.com', '9977997799');
    
-- RECORD 4
INSERT INTO
	customers (first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	('Gaurav', 'Khanna', 'M', '1990-12-31', 'gauravkhanna@gmail.com', '7799779977');
    
-- RECORD 5
INSERT INTO
	customers (customer_id)
VALUES
	(105);
    
-- RECORD 6
INSERT INTO
	customers (customer_id, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(106, 'Gupta', 'M', '1990-12-31', 'ravigupta@gmail.com', '9966996699');
    
-- RECORD 7
INSERT INTO
	customers (customer_id, first_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(107, 'Chetan', 'M', '1990-12-31', 'chetansharma@gmail.com', '6699669966');
    
-- RECORD 8
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(108, 'Varsha', 'Gupta', 'F', '1990-12-31', 'varshagupta@gmail.com', '9955995599');
    
-- RECORD 9    
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(109, 'Ankit', 'Verma', 'M', '1990-12-31', 'ankitkumarverma@gmail.com', '5599559955');
    
-- RECORD 10    
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(110, 'Virat', 'Kohli', 'M', '1990-12-31', 'viratkohli@gmail.com', '6699669966');
    
-- RECORD 10    
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, mobile_number)
VALUES
	(110, 'Virat', 'Kohli', 'M', '1990-12-31', '9999999999');

INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, mobile_number)
VALUES
	(111, 'Shubhman', 'Gill', 'M', '1990-12-31', '8888888888');
    
-- RECORD 11    
INSERT INTO
	customers (customer_id, first_name, last_name, gender, date_of_birth, email_address, mobile_number)
VALUES
	(111, 'Rohit', 'Sharma', 'M', '1990-12-31', 'rohitsharma@gmail.com', '994499449');