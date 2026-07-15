-- 1. Create Employee Table
CREATE TABLE employee (
                          employee_id BIGSERIAL PRIMARY KEY,
                          employee_code VARCHAR(20) UNIQUE NOT NULL,
                          full_name VARCHAR(100) NOT NULL,
                          email VARCHAR(100) NOT NULL,
                          role VARCHAR(50) NOT NULL,
                          department VARCHAR(50) NOT NULL
);

-- 2. Create Project Table (đã đồng bộ start_date và end_date)
CREATE TABLE project (
                         project_id BIGSERIAL PRIMARY KEY,
                         project_code VARCHAR(20) UNIQUE NOT NULL,
                         project_name VARCHAR(200) NOT NULL,
                         customer VARCHAR(100) NOT NULL,
                         status VARCHAR(20) NOT NULL, -- PLANNING, ACTIVE, COMPLETED
                         start_date DATE NOT NULL,
                         end_date DATE NOT NULL,
                         CONSTRAINT chk_project_dates CHECK (start_date <= end_date)
);

-- 3. Create Resource Allocation Table
CREATE TABLE allocation (
                            allocation_id BIGSERIAL PRIMARY KEY,
                            employee_id BIGINT NOT NULL,
                            project_id BIGINT NOT NULL,
                            allocation_percent INT NOT NULL,
                            role_in_project VARCHAR(100) NOT NULL,
                            start_date DATE NOT NULL,
                            end_date DATE NOT NULL,
                            CONSTRAINT fk_allocation_employee FOREIGN KEY (employee_id) REFERENCES employee(employee_id) ON DELETE CASCADE,
                            CONSTRAINT fk_allocation_project FOREIGN KEY (project_id) REFERENCES project(project_id) ON DELETE CASCADE,
                            CONSTRAINT chk_allocation_percent CHECK (allocation_percent >= 1 AND allocation_percent <= 100),
                            CONSTRAINT chk_allocation_dates CHECK (start_date <= end_date)
);

-- Tạo Index để tăng tốc truy vấn ở các câu lệnh JOIN và GROUP BY báo cáo
CREATE INDEX idx_allocation_employee ON allocation(employee_id);
CREATE INDEX idx_allocation_project ON allocation(project_id);