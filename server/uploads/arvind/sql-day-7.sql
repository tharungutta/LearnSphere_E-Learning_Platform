USE cdg_hyd_jfs_059;

DROP TABLE customers;

CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL
);

CREATE TABLE orders (
    order_id INT PRIMARY KEY,
    date_of_order DATETIME NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    customer_id INT NOT NULL,
    FOREIGN KEY(customer_id) REFERENCES customers(customer_id)
);

INSERT INTO customers(customer_id, first_name, last_name)
VALUES (101, 'Neha', 'Gupta'), (102, 'Ankit', 'Verma');

INSERT INTO customers(customer_id, first_name, last_name)
VALUES (103, 'Bharat', 'Sharma');

INSERT INTO orders(order_id, date_of_order, total_amount, customer_id)
VALUES (201, '2026-10-12 13:45:30', 25000, 101);

INSERT INTO orders(order_id, date_of_order, total_amount, customer_id)
VALUES (202, '2026-11-25 18:00:25', 500, 102);

INSERT INTO orders(order_id, date_of_order, total_amount, customer_id)
VALUES (203, '2026-11-25 15:10:01', 6500, 101);

INSERT INTO orders(order_id, date_of_order, total_amount, customer_id)
VALUES (204, '2026-11-25 15:10:01', 6500, 105);

CREATE TABLE students (
    student_id INT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE NOT NULL
);

CREATE TABLE courses (
    course_id INT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    short_code VARCHAR(20) UNIQUE NOT NULL,
    duration VARCHAR(10) NOT NULL
);

INSERT INTO students(student_id, first_name, last_name, date_of_birth)
VALUES (101, 'Bharat', 'Sharma', '1990-10-15'), (102, 'Neha', 'Kapoor', '1990-10-15'),
	   (103, 'Chetan', 'Sharma', '1990-10-15'), (104, 'Varsha', 'Jain', '1990-10-15'),
       (105, 'Gaurav', 'Verma', '1990-10-15'), (106, 'Sheetal', 'Gupta', '1990-10-15');
       
INSERT INTO courses(course_id, name, short_code, duration)
VALUES (201, 'Bachelors in Technology (Computer Science)', 'BTech(CS)', '4 years'),
	   (202, 'Masters in Technology (Computer Science)', 'MTech(CS)', '2 years'),
       (203, 'Bachelors in Technology (Artificial Intelligence)', 'BTech(AI)', '4 years'),
       (204, 'Masters in Technology (Artificial Intelligence)', 'MTech(AI)', '2 years'),
       (205, 'Diploma in Cloud Computing', 'Diploma(CC)', '6 months'),
       (206, 'Diploma in Hardware & Networking', 'Diploma(HN)', '3 months');

-- JUNCTION TABLE
CREATE TABLE enrollments (
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    PRIMARY KEY(student_id, course_id),
    FOREIGN KEY(student_id) REFERENCES students(student_id),
    FOREIGN KEY(course_id) REFERENCES courses(course_id)
);

INSERT INTO enrollments(student_id, course_id)
VALUES (101, 201), (101, 205);
INSERT INTO enrollments(student_id, course_id)
VALUES (102, 201), (102, 205);
INSERT INTO enrollments(student_id, course_id)
VALUES (103, 201);
INSERT INTO enrollments(student_id, course_id)
VALUES (104, 203);
INSERT INTO enrollments(student_id, course_id)
VALUES (104, 203);