package com.app.gapsi.ecommerce.service;



import com.app.gapsi.ecommerce.exception.ProveedorDuplicadoException;
import com.app.gapsi.ecommerce.exception.ProveedorNoEncontradoException;
import com.app.gapsi.ecommerce.model.Proveedor;
import com.app.gapsi.ecommerce.repository.ProveedorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;


@Service
public class ProveedorService {


    private final ProveedorRepository proveedorRepository;
    @Autowired
    public ProveedorService(ProveedorRepository proveedorRepository) {
        this.proveedorRepository = proveedorRepository;
    }

    public Page<Proveedor> listProveedores(int page, int size, Map<String, String> filters) {
        List<Proveedor> all = loadAllProveedores(); // método auxiliar

        // Aplicar filtros
        List<Proveedor> filtered = all.stream().filter(proveedor -> {
            for (Map.Entry<String, String> entry : filters.entrySet()) {
                String field = entry.getKey();
                String value = entry.getValue() != null ? entry.getValue().trim() : "";
                if (value.isEmpty()) continue; // ignorar valores vacíos

                String fieldValue = "";
                switch (field.toLowerCase()) {
                    case "nombre":
                        fieldValue = proveedor.getNombre();
                        break;
                    case "razonsocial":
                        fieldValue = proveedor.getRazonSocial();
                        break;
                    case "direccion":
                        fieldValue = proveedor.getDireccion();
                        break;
                    default:
                        // Ignorar campos desconocidos
                        continue;
                }

                if (fieldValue == null || !fieldValue.toLowerCase().contains(value.toLowerCase())) {
                    return false; // no coincide → descartar
                }
            }
            return true; // coincide con todos los filtros
        }).collect(Collectors.toList());

        // Paginación
        int start = Math.min(page * size, filtered.size());
        int end = Math.min(start + size, filtered.size());
        List<Proveedor> pageContent = filtered.subList(start, end);

        return new PageImpl<>(pageContent, PageRequest.of(page, size), filtered.size());
    }

    // Método auxiliar para cargar todos los proveedores (reutilizable)
    private List<Proveedor> loadAllProveedores() {
        return proveedorRepository.findAll(); // o mejor: crea un método en repo
    }

    public Optional<Proveedor> getProveedorById(String id) {
        return proveedorRepository.findById(id);
    }

    public Proveedor createProveedor(Proveedor proveedor) {
        if (proveedor.getNombre() == null || proveedor.getNombre().trim().isEmpty()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (proveedorRepository.existsByNombreAndNotId(proveedor.getNombre(), null)) {
            throw new ProveedorDuplicadoException("Ya existe un proveedor con ese nombre.");
        }
        return proveedorRepository.save(proveedor);
    }

    public Proveedor updateProveedor(String id, Proveedor proveedor) {
        if (!proveedorRepository.findById(id).isPresent()) {
            throw new ProveedorNoEncontradoException("Proveedor con ID " + id + " no encontrado.");
        }
        if (proveedorRepository.existsByNombreAndNotId(proveedor.getNombre(), id)) {
            throw new ProveedorDuplicadoException("Ya existe otro proveedor con ese nombre.");
        }
        proveedor.setId(id);
        return proveedorRepository.update(proveedor);
    }

    public void deleteProveedor(String id) {
        if (!proveedorRepository.findById(id).isPresent()) {
            throw new ProveedorNoEncontradoException("Proveedor con ID " + id + " no encontrado.");
        }
        proveedorRepository.deleteById(id);
    }

    public boolean validateNombreUnico(String nombre, String id) {
        return !proveedorRepository.existsByNombreAndNotId(nombre, id);
    }
}