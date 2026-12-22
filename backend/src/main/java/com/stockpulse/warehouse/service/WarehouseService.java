package org.stockpulse.warehouse.service;

import org.stockpulse.warehouse.dto.WarehouseRequest;
import org.stockpulse.warehouse.dto.WarehouseResponse;
import org.stockpulse.warehouse.entity.Warehouse;
import org.stockpulse.warehouse.repository.WarehouseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;

    public WarehouseService(WarehouseRepository warehouseRepository) {
        this.warehouseRepository = warehouseRepository;
    }

    public WarehouseResponse createWarehouse(WarehouseRequest request) {
        if (warehouseRepository.existsByCodeIgnoreCase(request.getCode())) {
            throw new IllegalArgumentException("Warehouse code already exists");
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

        warehouseRepository.findByCodeIgnoreCase(request.getCode())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Warehouse code already exists");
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
                .orElseThrow(() -> new IllegalArgumentException("Warehouse not found: " + id));
    }

    private void applyRequest(Warehouse warehouse, WarehouseRequest request) {
        warehouse.setCode(request.getCode().trim());
        warehouse.setName(request.getName().trim());
        warehouse.setAddress(request.getAddress().trim());
        warehouse.setCity(request.getCity().trim());
    }
}
