import initSqlJs from 'sql.js';

let SQL_ENGINE = null;
async function getSqlEngine() {
  if (!SQL_ENGINE) SQL_ENGINE = await initSqlJs();
  return SQL_ENGINE;
}

export const SQL_DATASETS = [
  {
    id: 'institute',
    name: 'Institute Management Database',
    description: 'Students, courses, instructors, and enrollments across semesters.',
    schemaSql: `
      CREATE TABLE instructors (id INTEGER PRIMARY KEY, name TEXT, department TEXT);
      CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, credits INTEGER, instructor_id INTEGER);
      CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, major TEXT, gpa REAL);
      CREATE TABLE enrollments (student_id INTEGER, course_id INTEGER, grade TEXT);
      INSERT INTO instructors VALUES (1,'Dr. Aarav Menon','CS'),(2,'Diya Rao','Design'),(3,'Kabir Shah','Data');
      INSERT INTO courses VALUES (101,'Algorithms',4,1),(102,'UI Systems',3,2),(103,'Database Systems',4,3);
      INSERT INTO students VALUES (1,'Tharun','CS',3.9),(2,'Maya','Data',3.7),(3,'Arjun','CS',3.5),(4,'Elena','Design',3.8);
      INSERT INTO enrollments VALUES (1,101,'A'),(1,103,'A'),(2,103,'B'),(3,101,'B'),(4,102,'A');
    `,
    tables: ['instructors', 'courses', 'students', 'enrollments'],
    exercises: [
      { id: 'inst-1', title: 'Top CS Students', difficulty: 'easy', prompt: 'List student names and GPAs for major = "CS" ordered by GPA descending.', solutionSql: 'SELECT name, gpa FROM students WHERE major = "CS" ORDER BY gpa DESC;' },
      { id: 'inst-2', title: 'Course Enrollment Counts', difficulty: 'medium', prompt: 'Return each course title and total enrolled students.', solutionSql: 'SELECT c.title, COUNT(e.student_id) AS total FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id GROUP BY c.id, c.title ORDER BY total DESC;' },
    ],
  },
  {
    id: 'employee',
    name: 'Employee Management Database',
    description: 'Departments, employees, salaries, and managers.',
    schemaSql: `
      CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, location TEXT);
      CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, salary INTEGER, role TEXT);
      INSERT INTO departments VALUES (1,'Engineering','Hyderabad'),(2,'Product','Bengaluru'),(3,'Data','Pune');
      INSERT INTO employees VALUES (1,'Rohan',1,140000,'Staff Eng'),(2,'Sneha',1,115000,'Backend Eng'),(3,'Kiran',2,98000,'PM'),(4,'Ananya',3,125000,'Data Lead');
    `,
    tables: ['departments', 'employees'],
    exercises: [
      { id: 'emp-1', title: 'Average Salary by Department', difficulty: 'medium', prompt: 'Find department name and average salary.', solutionSql: 'SELECT d.name, AVG(e.salary) AS avg_salary FROM departments d JOIN employees e ON d.id = e.dept_id GROUP BY d.id, d.name;' },
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Sales Database',
    description: 'Customers, products, orders, and order line items.',
    schemaSql: `
      CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
      CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
      CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL, status TEXT);
      INSERT INTO customers VALUES (1,'Vikram','Hyderabad'),(2,'Priya','Chennai'),(3,'Neha','Mumbai');
      INSERT INTO products VALUES (1,'Mechanical Keyboard','Hardware',4500),(2,'4K Monitor','Hardware',28000),(3,'USB-C Hub','Accessories',1800);
      INSERT INTO orders VALUES (10,1,4500,'paid'),(11,1,28000,'paid'),(12,2,1800,'pending');
    `,
    tables: ['customers', 'products', 'orders'],
    exercises: [
      { id: 'ecom-1', title: 'Total Spend per Customer', difficulty: 'medium', prompt: 'List customer name and sum of paid order totals.', solutionSql: 'SELECT c.name, SUM(o.total) AS spend FROM customers c JOIN orders o ON c.id = o.customer_id WHERE o.status = "paid" GROUP BY c.id, c.name;' },
    ],
  },
  {
    id: 'banking',
    name: 'Banking Practice Database',
    description: 'Accounts, branches, and ledger transactions.',
    schemaSql: `
      CREATE TABLE accounts (id INTEGER PRIMARY KEY, holder TEXT, account_type TEXT, balance REAL);
      CREATE TABLE transactions (id INTEGER PRIMARY KEY, account_id INTEGER, tx_type TEXT, amount REAL);
      INSERT INTO accounts VALUES (1,'Aditi','Savings',85000),(2,'Rahul','Checking',32000),(3,'Meera','Savings',142000);
      INSERT INTO transactions VALUES (1,1,'credit',15000),(2,1,'debit',4000),(3,3,'credit',25000);
    `,
    tables: ['accounts', 'transactions'],
    exercises: [
      { id: 'bank-1', title: 'High-Balance Savings Accounts', difficulty: 'easy', prompt: 'Select holder and balance for Savings accounts with balance > 50000.', solutionSql: 'SELECT holder, balance FROM accounts WHERE account_type = "Savings" AND balance > 50000 ORDER BY balance DESC;' },
    ],
  },
  {
    id: 'hospital',
    name: 'Hospital Management Database',
    description: 'Doctors, patients, and scheduled appointments.',
    schemaSql: `
      CREATE TABLE doctors (id INTEGER PRIMARY KEY, name TEXT, specialty TEXT);
      CREATE TABLE patients (id INTEGER PRIMARY KEY, name TEXT, age INTEGER);
      CREATE TABLE appointments (id INTEGER PRIMARY KEY, doctor_id INTEGER, patient_id INTEGER, fee REAL);
      INSERT INTO doctors VALUES (1,'Dr. Rao','Cardiology'),(2,'Dr. Iyer','Neurology');
      INSERT INTO patients VALUES (1,'Suresh',54),(2,'Lakshmi',42),(3,'Karthik',29);
      INSERT INTO appointments VALUES (1,1,1,1200),(2,1,2,1200),(3,2,3,1500);
    `,
    tables: ['doctors', 'patients', 'appointments'],
    exercises: [
      { id: 'hosp-1', title: 'Revenue by Doctor', difficulty: 'medium', prompt: 'Return each doctor name and total appointment fees.', solutionSql: 'SELECT d.name, SUM(a.fee) AS revenue FROM doctors d JOIN appointments a ON d.id = a.doctor_id GROUP BY d.id, d.name;' },
    ],
  },
  {
    id: 'library',
    name: 'Library Management Database',
    description: 'Books, members, and active loan records.',
    schemaSql: `
      CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author TEXT, available INTEGER);
      CREATE TABLE loans (id INTEGER PRIMARY KEY, book_id INTEGER, member_name TEXT, returned INTEGER);
      INSERT INTO books VALUES (1,'Designing Data-Intensive Apps','Martin Kleppmann',1),(2,'Clean Code','Robert Martin',0);
      INSERT INTO loans VALUES (1,2,'Deepak',0),(2,1,'Swathi',1);
    `,
    tables: ['books', 'loans'],
    exercises: [
      { id: 'lib-1', title: 'Unreturned Loans', difficulty: 'easy', prompt: 'List book titles and member names for unreturned loans (returned = 0).', solutionSql: 'SELECT b.title, l.member_name FROM books b JOIN loans l ON b.id = l.book_id WHERE l.returned = 0;' },
    ],
  },
  {
    id: 'bus',
    name: 'College Bus Management Database',
    description: 'Routes, buses, drivers, and student passes.',
    schemaSql: `
      CREATE TABLE routes (id INTEGER PRIMARY KEY, route_name TEXT, stops INTEGER);
      CREATE TABLE buses (id INTEGER PRIMARY KEY, plate TEXT, route_id INTEGER, capacity INTEGER);
      INSERT INTO routes VALUES (1,'Kukatpally - Campus',14),(2,'Madhapur - Campus',11);
      INSERT INTO buses VALUES (1,'TS09-AB-1024',1,50),(2,'TS09-CD-8821',2,45);
    `,
    tables: ['routes', 'buses'],
    exercises: [
      { id: 'bus-1', title: 'Bus Capacity by Route', difficulty: 'easy', prompt: 'Show route_name, plate, and capacity ordered by capacity descending.', solutionSql: 'SELECT r.route_name, b.plate, b.capacity FROM routes r JOIN buses b ON r.id = b.route_id ORDER BY b.capacity DESC;' },
    ],
  },
];

export function normalizeSqlRows(result) {
  if (!result || !result.length) return { columns: [], rows: [] };
  const [{ columns, values }] = result;
  return { columns, rows: values };
}

export async function gradeSqlExercise({ datasetId, exerciseId, userSql }) {
  const dataset = SQL_DATASETS.find((d) => d.id === datasetId);
  if (!dataset) return { passed: false, feedback: 'Dataset not found.' };
  const exercise = dataset.exercises.find((e) => e.id === exerciseId);
  if (!exercise) return { passed: false, feedback: 'Exercise not found.' };

  const SQL = await getSqlEngine();

  const runInFreshDb = (query) => {
    const db = new SQL.Database();
    try {
      db.run(dataset.schemaSql);
      return normalizeSqlRows(db.exec(query));
    } finally {
      db.close();
    }
  };

  try {
    const expected = runInFreshDb(exercise.solutionSql);
    const actual = runInFreshDb(userSql);
    const passed = JSON.stringify(expected.rows) === JSON.stringify(actual.rows);
    return {
      passed,
      feedback: passed ? 'Query output matches expected result!' : `Expected ${expected.rows.length} row(s), got ${actual.rows.length}. Check filtering, joins, or ordering.`,
      actual,
    };
  } catch (err) {
    return { passed: false, feedback: `SQL Error: ${err.message}` };
  }
}
