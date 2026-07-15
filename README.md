Markdown

# Project Resource Allocation Management System (PRAMS)



Hệ thống quản lý phân bổ nguồn nhân lực (Resource Allocation) dành cho các tổ chức công nghệ và doanh nghiệp phần mềm.



---



## 🛠 Công Nghệ Sử Dụng (Tech Stack)

- **Backend Framework:** Java 17+, Spring Boot 3.x

- **Database:** PostgreSQL (Hệ quản trị cơ sở dữ liệu quan hệ)

- **ORM & Data Access:** Spring Data JPA / Hibernate

- **Tài liệu API:** Springdoc OpenAPI v3 (Swagger UI)

- **Build Tool:** Maven

- **Tiện ích:** Lombok, Jakarta Validation



---



## 📐 Kiến Trúc Hệ Thống (Layered Architecture)

Dự án được xây dựng dựa trên nguyên lý **SOLID** và kiến trúc phân lớp:

- **`model/entity`**: Cấu trúc các bảng vật lý dưới DB (`employee`, `project`, `allocation`).

- **`dto`**: Đóng gói dữ liệu đầu vào (Request) và đầu ra (Response).

- **`repository`**: Tầng giao tiếp Database, tối ưu hóa các câu truy vấn JPQL.

- **`service` & `service.impl`**: Xử lý logic nghiệp vụ, quản lý Transaction.

- **`controller`**: Tiếp nhận và phân phối luồng API RESTful.

- **`exception`**: Quản lý lỗi tập trung (`GlobalExceptionHandler`).



---



## 📌 Các Business Rules được kiểm soát nghiêm ngặt



1. **Rule 1: Giới hạn tỉ lệ phân bổ (Allocation Bounds)**

   - Phần trăm phân bổ của nhân viên vào một dự án bắt buộc phải nằm trong khoảng từ `1%` đến `100%`.

2. **Rule 2: Ngăn ngừa quá tải tổng thể (Workload Validation)**

   - Tổng công suất phân bổ hoạt động thực tế của một nhân sự trên tất cả các dự án đang chạy song song không được phép vượt quá `100%`.

3. **Rule 3: Trạng thái dự án hoạt động (Project Status Check)**

   - Không cho phép gán hoặc phân bổ nhân viên vào các dự án đã kết thúc (`COMPLETED`).

4. **Rule 4: Ràng buộc thời gian lồng ghép (Timeline Consistency)**

   - Ngày bắt đầu phân bổ nhân sự phải trước hoặc bằng ngày kết thúc phân bổ (`startDate` <= `endDate`).

   - Khoảng thời gian phân bổ của nhân viên bắt buộc phải nằm trọn vẹn trong khoảng thời gian diễn ra của dự án.



---



## ⚙️ Hướng Dẫn Cấu Cấu Hình & Khởi Chạy



### 1. Cấu hình Database (PostgreSQL)

1. Tạo một database mới tên là:

   ```sql

   CREATE DATABASE resource_allocation_db;

Thực thi toàn bộ script trong file schema.sql để dựng cấu trúc các bảng.



Mở file src/main/resources/application.properties và điều chỉnh thông tin đăng nhập:



Properties

spring.datasource.url=jdbc:postgresql://localhost:5432/resource_allocation_db

spring.datasource.username=postgres

spring.datasource.password=your_password_here

spring.jpa.hibernate.ddl-auto=update

2. Khởi chạy ứng dụng

Mở Terminal tại thư mục gốc của dự án và chạy lệnh:



Bash

mvn clean install

mvn spring-boot:run

Ứng dụng sẽ khởi chạy tại cổng mặc định 8080.



3. Swagger UI

Khi ứng dụng đang chạy, truy cập đường dẫn sau để xem tài liệu chi tiết:

👉 http://localhost:8080/swagger-ui/index.html



📑 Danh Sách Các Endpoint API Chính

1. Employee Endpoints

POST /employees - Tạo mới một nhân sự.



GET /employees - Lấy toàn bộ danh sách nhân sự.



GET /employees/{id}/workload - Xem chi tiết năng suất và dung lượng % còn trống.



2. Project Endpoints

POST /projects - Tạo mới dự án.



GET /projects - Xem danh sách toàn bộ dự án.



3. Allocation Endpoints

POST /allocations - Tạo phân bổ nhân sự vào dự án.



PUT /allocations/{id} - Cập nhật thông tin phân bổ.



DELETE /allocations/{id} - Gỡ bỏ phân bổ.



4. Reporting Endpoints (Báo cáo tổng hợp)

GET /reports/utilization - Báo cáo tỉ lệ hiệu suất làm việc tổng của toàn bộ nhân sự.



GET /reports/available - Báo cáo danh sách các nhân sự đang còn trống tải.



GET /reports/overloaded - Báo cáo danh sách nhân sự có nguy cơ quá tải (> 90%).