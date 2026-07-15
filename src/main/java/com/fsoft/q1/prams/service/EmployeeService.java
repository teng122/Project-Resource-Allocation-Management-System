package com.fsoft.q1.prams.service;

import com.fsoft.q1.prams.dto.EmployeeRequest;
import com.fsoft.q1.prams.entity.Employee;

import java.util.List;

public interface EmployeeService {
    Employee createEmployee(EmployeeRequest request);
    List<Employee> getAllEmployees();
    Employee getEmployeeById(Long id);
}