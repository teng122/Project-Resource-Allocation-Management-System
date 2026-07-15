package com.fsoft.q1.prams.controller;

import com.fsoft.q1.prams.dto.AllocationRequest;
import com.fsoft.q1.prams.entity.Allocation;
import com.fsoft.q1.prams.service.AllocationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/allocations")
@RequiredArgsConstructor
public class AllocationController {

    private final AllocationService allocationService;

    @PostMapping
    public ResponseEntity<Allocation> createAllocation(@Valid @RequestBody AllocationRequest request) {
        Allocation createdAllocation = allocationService.createAllocation(request);
        return new ResponseEntity<>(createdAllocation, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Allocation> updateAllocation(@PathVariable Long id, @Valid @RequestBody AllocationRequest request) {
        Allocation updatedAllocation = allocationService.updateAllocation(id, request);
        return ResponseEntity.ok(updatedAllocation);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAllocation(@PathVariable Long id) {
        allocationService.deleteAllocation(id);
        return ResponseEntity.noContent().build();
    }
}
