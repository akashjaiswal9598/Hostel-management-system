CREATE DATABASE IF NOT EXISTS smart_hostel;
USE smart_hostel;

CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(150) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL, role VARCHAR(30) DEFAULT 'admin');
CREATE TABLE IF NOT EXISTS students (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), roll_number VARCHAR(50) UNIQUE, phone VARCHAR(20), email VARCHAR(150), course VARCHAR(100), year VARCHAR(20), room VARCHAR(20), bed VARCHAR(20), total_fee DECIMAL(10,2) DEFAULT 0, paid_fee DECIMAL(10,2) DEFAULT 0, status VARCHAR(20) DEFAULT 'Active');
CREATE TABLE IF NOT EXISTS rooms (id INT AUTO_INCREMENT PRIMARY KEY, room_number VARCHAR(20) UNIQUE, floor VARCHAR(20), room_type VARCHAR(50), beds INT DEFAULT 0, occupied_beds INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS attendance (id INT AUTO_INCREMENT PRIMARY KEY, student_id INT, student_name VARCHAR(100), attendance_date DATE, status VARCHAR(20), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS complaints (id INT AUTO_INCREMENT PRIMARY KEY, student_id INT, student_name VARCHAR(100), title VARCHAR(200), category VARCHAR(50), priority VARCHAR(20), description TEXT, status VARCHAR(20) DEFAULT 'Pending', complaint_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS notices (id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200), category VARCHAR(50), notice_date DATE, expiry_date DATE NULL, priority VARCHAR(20), description TEXT);
CREATE TABLE IF NOT EXISTS payments (id INT AUTO_INCREMENT PRIMARY KEY, student_id INT, student_name VARCHAR(100), amount DECIMAL(10,2), payment_date DATE, method VARCHAR(30), reference VARCHAR(100));
CREATE TABLE IF NOT EXISTS mess_menu (id INT AUTO_INCREMENT PRIMARY KEY, menu_date DATE, meal_type VARCHAR(20), items TEXT, start_time TIME NULL, end_time TIME NULL);
CREATE TABLE IF NOT EXISTS mess_attendance (id INT AUTO_INCREMENT PRIMARY KEY, student_id INT, student_name VARCHAR(100), meal_date DATE, meal_type VARCHAR(20), taken TINYINT DEFAULT 0);

INSERT IGNORE INTO users (email, password, role) VALUES ('admin@hostel.com', 'ChangeMe123', 'admin');
