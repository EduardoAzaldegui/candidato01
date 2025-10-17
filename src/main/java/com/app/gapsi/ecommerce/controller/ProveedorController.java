package com.app.gapsi.ecommerce.controller;

import com.app.gapsi.ecommerce.model.Proveedor;
import com.app.gapsi.ecommerce.service.ProveedorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/proveedores")
public class ProveedorController {


    private final ProveedorService proveedorService;



    @Autowired
    public ProveedorController(ProveedorService proveedorService) {
        this.proveedorService = proveedorService;
    }




    // Endpoint de bienvenida (peso 5)
    @GetMapping("/bienvenida")
    public ResponseEntity<Map<String, String>> bienvenida() {
        Map<String, String> response = new HashMap<>();
        response.put("mensaje", "Bienvenido Candidato 01");
        response.put("version", "1.0.0");
        return ResponseEntity.ok(response);
    }



    // Listar con paginación
    @GetMapping
    public ResponseEntity<Page<Proveedor>> listarProveedores(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam Map<String, String> allParams) {
        // Filtrar solo los campos válidos: nombre, razonSocial, direccion
        Map<String, String> filters = new HashMap<>();
        if (allParams.containsKey("nombre")) filters.put("nombre", allParams.get("nombre"));
        if (allParams.containsKey("razonSocial")) filters.put("razonSocial", allParams.get("razonSocial"));
        if (allParams.containsKey("direccion")) filters.put("direccion", allParams.get("direccion"));

        Page<Proveedor> proveedores = proveedorService.listProveedores(page, size, filters);
        return ResponseEntity.ok(proveedores);
    }




    // Crear proveedor
    @PostMapping
    public ResponseEntity<Proveedor> crearProveedor(@RequestBody Proveedor proveedor) {
        Proveedor saved = proveedorService.createProveedor(proveedor);
        return ResponseEntity.ok(saved);
    }

    // Actualizar proveedor
    @PutMapping("/{id}")
    public ResponseEntity<Proveedor> actualizarProveedor(@PathVariable String id, @RequestBody Proveedor proveedor) {
        proveedor.setId(id);
        Proveedor updated = proveedorService.updateProveedor(id, proveedor);
        return ResponseEntity.ok(updated);
    }

    // Eliminar proveedor
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarProveedor(@PathVariable String id) {
        proveedorService.deleteProveedor(id);
        return ResponseEntity.noContent().build();
    }

    // Validar nombre único (para front-end)
    @PostMapping("/validar-nombre")
    public ResponseEntity<Map<String, Boolean>> validarNombre(@RequestBody NombreValidacionRequest request) {
        boolean esUnico = proveedorService.validateNombreUnico(request.getNombre(), request.getId());
        Map<String, Boolean> response = new HashMap<>();
        response.put("esUnico", esUnico);
        return ResponseEntity.ok(response);
    }

    // Clase auxiliar para validación
    static class NombreValidacionRequest {
        private String nombre;
        private String id; // puede ser null

        public String getNombre() { return nombre; }
        public void setNombre(String nombre) { this.nombre = nombre; }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
    }
}