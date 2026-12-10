CREATE DATABASE IF NOT EXISTS fyp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fyp;

CREATE TABLE IF NOT EXISTS students (
  student_reg_number VARCHAR(30) PRIMARY KEY,
  student_first_name VARCHAR(80) NOT NULL,
  student_last_name VARCHAR(80) NOT NULL,
  student_gender ENUM('Male','Female','Other') NOT NULL,
  student_email VARCHAR(150) NOT NULL UNIQUE,
  student_phone_number VARCHAR(30) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS options (
  option_code VARCHAR(20) PRIMARY KEY,
  option_name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
  department_code VARCHAR(20) PRIMARY KEY,
  department_name VARCHAR(120) NOT NULL,
  option_code VARCHAR(20) NOT NULL,
  CONSTRAINT fk_department_option FOREIGN KEY (option_code) REFERENCES options(option_code)
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(160) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','supervisor') NOT NULL,
  option_code VARCHAR(20) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (option_code) REFERENCES options(option_code)
);

CREATE TABLE IF NOT EXISTS projects (
  project_code INT AUTO_INCREMENT PRIMARY KEY,
  project_name VARCHAR(180) NOT NULL,
  project_problems TEXT NOT NULL,
  project_solutions TEXT NOT NULL,
  project_abstract TEXT NOT NULL,
  project_dissertation VARCHAR(255) NULL,
  project_source_codes VARCHAR(255) NULL,
  option_code VARCHAR(20) NOT NULL,
  student_reg_number VARCHAR(30) NOT NULL,
  status ENUM('Draft','Submitted','Approved','Rejected','Completed') DEFAULT 'Draft',
  supervisor_email VARCHAR(150) NULL,
  feedback TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (option_code) REFERENCES options(option_code),
  FOREIGN KEY (student_reg_number) REFERENCES students(student_reg_number) ON DELETE CASCADE,
  FOREIGN KEY (supervisor_email) REFERENCES users(email) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS supervisor_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_code INT NOT NULL,
  sender_email VARCHAR(150) NOT NULL,
  sender_role ENUM('student','supervisor','admin') NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_code) REFERENCES projects(project_code) ON DELETE CASCADE
);

-- Starter option; change or add options from phpMyAdmin/MySQL as needed.
INSERT IGNORE INTO options(option_code, option_name) VALUES ('IT','Information Technology');
INSERT IGNORE INTO departments(department_code, department_name, option_code)
VALUES ('ICT','Information and Communication Technology','IT');

-- Create an admin account using: node scripts/create-admin.js admin@example.com "Admin123!" "Portal Administrator"
