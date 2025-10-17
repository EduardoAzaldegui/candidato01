package com.app.gapsi.ecommerce.repository;


import com.app.gapsi.ecommerce.exception.ProveedorNoEncontradoException;
import com.app.gapsi.ecommerce.model.Proveedor;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Repository;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class ProveedorRepository {

    private static final String BD_FILE_NAME = "bd.json";
    private final ObjectMapper objectMapper;

    @Autowired
    public ProveedorRepository(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }



    public List<Proveedor> findAll() {
        return loadProveedores(); // reutiliza el método existente
    }


    // Obtener la ruta del archivo bd.json en src/main/resources
    private Path getFilePath() {
        Path dataDir = Paths.get("data"); // Carpeta en la raíz del proyecto
        Path filePath = dataDir.resolve(BD_FILE_NAME);
        try {
            if (!Files.exists(dataDir)) {
                Files.createDirectories(dataDir);
            }
            if (!Files.exists(filePath)) {
                // Copiar desde resources si no existe
                ClassPathResource resource = new ClassPathResource(BD_FILE_NAME);
                if (resource.exists()) {
                    Files.copy(resource.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
                } else {
                    // Crear vacío
                    Files.createFile(filePath);
                    objectMapper.writeValue(Files.newBufferedWriter(filePath), new ArrayList<Proveedor>());
                }
            }
            return filePath;
        } catch (Exception e) {
            throw new RuntimeException("Error al manejar archivo bd.json", e);
        }
    }

    // Cargar lista desde JSON
    private List<Proveedor> loadProveedores() {
        Path filePath = getFilePath();
        try (InputStream inputStream = Files.newInputStream(filePath);
             Reader reader = new InputStreamReader(inputStream, StandardCharsets.UTF_8)) {

            return objectMapper.readValue(reader, objectMapper.getTypeFactory().constructCollectionType(List.class, Proveedor.class));
        } catch (IOException e) {
            throw new RuntimeException("Error al cargar proveedores desde JSON", e);
        }
    }

    // Guardar lista en JSON (sobreescribe el archivo original)
    private void saveProveedores(List<Proveedor> proveedores) {
        Path filePath = getFilePath();
        try (Writer writer = new OutputStreamWriter(Files.newOutputStream(filePath), StandardCharsets.UTF_8)) {
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(writer, proveedores);
        } catch (IOException e) {
            throw new RuntimeException("Error al guardar proveedores en JSON", e);
        }
    }



    // Contar total
    public int count() {
        return loadProveedores().size();
    }

    // Buscar por ID
    public Optional<Proveedor> findById(String id) {
        return loadProveedores().stream()
                .filter(p -> p.getId().equals(id))
                .findFirst();
    }

    // Buscar por nombre (para validación de duplicados)
    public Optional<Proveedor> findByNombre(String nombre) {
        return loadProveedores().stream()
                .filter(p -> p.getNombre().equalsIgnoreCase(nombre))
                .findFirst();
    }



    // Guardar nuevo proveedor
    public Proveedor save(Proveedor proveedor) {
        List<Proveedor> proveedores = loadProveedores();

        // Si ya tiene ID, no generamos uno nuevo (caso de actualización)
        if (proveedor.getId() != null && !proveedor.getId().isEmpty()) {
            // Verificamos si ya existe (para evitar sobrescritura accidental)
            if (proveedores.stream().anyMatch(p -> p.getId().equals(proveedor.getId()))) {
                throw new RuntimeException("Ya existe un proveedor con ID " + proveedor.getId());
            }
            proveedores.add(proveedor);
            saveProveedores(proveedores);
            return proveedor;
        }

        // Generar nuevo ID único
        int maxId = 0;
        for (Proveedor p : proveedores) {
            try {
                int idNum = Integer.parseInt(p.getId());
                if (idNum > maxId) {
                    maxId = idNum;
                }
            } catch (NumberFormatException e) {
                // Si el ID no es numérico, lo ignoramos para el cálculo
            }
        }
        String nuevoId = String.valueOf(maxId + 1);
        proveedor.setId(nuevoId);

        proveedores.add(proveedor);
        saveProveedores(proveedores);
        return proveedor;
    }



    // Actualizar proveedor
    public Proveedor update(Proveedor proveedor) {
        List<Proveedor> proveedores = loadProveedores();
        boolean found = false;
        for (int i = 0; i < proveedores.size(); i++) {
            if (proveedores.get(i).getId().equals(proveedor.getId())) {
                proveedores.set(i, proveedor);
                found = true;
                break;
            }
        }
        if (!found) {
            throw new ProveedorNoEncontradoException("Proveedor con ID " + proveedor.getId() + " no encontrado.");
        }
        saveProveedores(proveedores);
        return proveedor;
    }



    // Eliminar por ID
    public void deleteById(String id) {
        List<Proveedor> proveedores = loadProveedores();
        proveedores.removeIf(p -> p.getId().equals(id));
        saveProveedores(proveedores);
    }

    // Validar si nombre ya existe (excluyendo el propio ID si se está actualizando)
    public boolean existsByNombreAndNotId(String nombre, String id) {
        return loadProveedores().stream()
                .anyMatch(p -> p.getNombre().equalsIgnoreCase(nombre) && !p.getId().equals(id));
    }
}