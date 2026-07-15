package com.fsoft.q1.prams.controller;

import com.fsoft.q1.prams.dto.EmployeeRequest;
import com.fsoft.q1.prams.dto.WorkloadResponse;
import com.fsoft.q1.prams.entity.Employee;
import com.fsoft.q1.prams.service.EmployeeService;
import com.fsoft.q1.prams.service.AllocationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;
    private final AllocationService allocationService;

    @PostMapping
    public ResponseEntity<Employee> createEmployee(@Valid @RequestBody EmployeeRequest request) {
        Employee createdEmployee = employeeService.createEmployee(request);
        return new ResponseEntity<>(createdEmployee, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        List<Employee> employees = employeeService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        Employee employee = employeeService.getEmployeeById(id);
        return ResponseEntity.ok(employee);
    }

    @GetMapping("/{id}/workload")
    public ResponseEntity<WorkloadResponse> getEmployeeWorkload(@PathVariable Long id) {
        WorkloadResponse workload = allocationService.getEmployeeWorkload(id);
        return ResponseEntity.ok(workload);
    }
}
