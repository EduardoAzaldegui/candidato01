# Gapsi e-Commerce – Backend para Gestión de Proveedores

Backend desarrollado en **Spring Boot** para el mantenimiento de proveedores del e-commerce **Gapsi**.  
Este servicio expone una API REST que permite gestionar proveedores con persistencia en un archivo JSON, validación de unicidad, paginación y manejo estandarizado de errores.

> ⚠️ **Nota**: El enunciado solicitaba Node.js, pero se optó por **Spring Boot** por su robustez, tipado fuerte, patrones de diseño claros y facilidad para cumplir con los requisitos de calidad, mantenibilidad y entrega ágil.

---

## ✅ Requisitos funcionales implementados

| Requisito | Estado |
|----------|--------|
| Pantalla de bienvenida con mensaje y versión | ✅ |
| CRUD de proveedores (paginado) | ✅ |
| Validación de nombre único (considerando ID en actualizaciones) | ✅ |
| Persistencia en `bd.json` en `src/main/resources/` | ✅ |
| Manejo de errores estandarizado (400, 404, 409, 500) | ✅ |

---

## 🛠️ Tecnologías utilizadas

- **Java 17**
- **Spring Boot 3.3.x**
- **Spring Web**
- **Spring Data Commons** (para `Page`, `Pageable`)
- **Jackson** (serialización JSON)
- **Maven** (gestión de dependencias)

---


---

## 🧩 Patrones de diseño implementados

1. **Repository Pattern**
    - Archivo: `ProveedorRepository.java`
    - Separa la lógica de acceso a datos del negocio.

2. **Service Layer Pattern**
    - Archivo: `ProveedorService.java`
    - Encapsula reglas de negocio y coordina con el repositorio.

---

## 🚀 Cómo ejecutar el proyecto

### Requisitos previos
- JDK 17+
- Maven 3.6+

### Pasos
1. Clonar el repositorio:
    ```bash
   git clone https://github.com/EduardoAzaldegui/candidato01.git
   cd candidato01


2. Compilar y ejecutar:
  ```bash
mvn spring-boot:run
