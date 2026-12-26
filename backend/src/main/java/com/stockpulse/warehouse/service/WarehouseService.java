package com.stockpulse.warehouse.service;


import com.stockpulse.common.ConflictException;
import com.stockpulse.common.ResourceNotFoundException;
import com.stockpulse.warehouse.dto.WarehouseRequest;
import com.stockpulse.warehouse.dto.WarehouseResponse;
import com.stockpulse.warehouse.entity.Warehouse;
import com.stockpulse.warehouse.repository.WarehouseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;

    public WarehouseService(WarehouseRepository warehouseRepository) {
        this.warehouseRepository = warehouseRepository;
    }

    public WarehouseResponse createWarehouse(WarehouseRequest request) {
        if (warehouseRepository.existsByCodeIgnoreCase(
                request.getCode().trim())) {

            throw new ConflictException("Warehouse code already exists");
        }

        Warehouse warehouse = new Warehouse();
        applyRequest(warehouse, request);
        warehouse.setActive(true);

        return WarehouseResponse.from(warehouseRepository.save(warehouse));
    }

    public List<WarehouseResponse> getAllWarehouses() {
        return warehouseRepository.findAllByActiveTrue()
                .stream()
                .map(WarehouseResponse::from)
                .toList();
    }

    public WarehouseResponse getWarehouseById(Long id) {
        return WarehouseResponse.from(findActiveWarehouse(id));
    }

    public WarehouseResponse updateWarehouse(Long id, WarehouseRequest request) {
        Warehouse warehouse = findActiveWarehouse(id);

        warehouseRepository.findByCodeIgnoreCase(
                        request.getCode().trim())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException(
                            "Warehouse code already exists");
                });

        applyRequest(warehouse, request);
        return WarehouseResponse.from(warehouseRepository.save(warehouse));
    }

    public void deleteWarehouse(Long id) {
        Warehouse warehouse = findActiveWarehouse(id);
        warehouse.setActive(false);
        warehouseRepository.save(warehouse);
    }

    private Warehouse findActiveWarehouse(Long id) {
        return warehouseRepository.findById(id)
                .filter(Warehouse::isActive)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Warehouse not found: " + id));
    }

    private void applyRequest(Warehouse warehouse, WarehouseRequest request) {
        warehouse.setCode(request.getCode().trim());
        warehouse.setName(request.getName().trim());
        warehouse.setAddress(request.getAddress().trim());
        warehouse.setCity(request.getCity().trim());
    }
}