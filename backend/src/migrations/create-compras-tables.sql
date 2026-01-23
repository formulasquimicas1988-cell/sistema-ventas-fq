-- Tabla de Proveedores (similar a clientes)
CREATE TABLE IF NOT EXISTS proveedores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    rtn VARCHAR(50),
    telefono VARCHAR(20),
    correo VARCHAR(100),
    direccion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de Compras
CREATE TABLE IF NOT EXISTS compras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    numero_factura VARCHAR(100) NOT NULL,
    proveedor_id INT NOT NULL,
    gravado DECIMAL(15, 2) DEFAULT 0.00,
    impuesto DECIMAL(15, 2) DEFAULT 0.00,
    exento DECIMAL(15, 2) DEFAULT 0.00,
    sub_total DECIMAL(15, 2) DEFAULT 0.00,
    total DECIMAL(15, 2) DEFAULT 0.00,
    mes VARCHAR(20) NOT NULL,
    declaracion VARCHAR(20),
    pagado BOOLEAN DEFAULT FALSE,
    fecha_pago DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
    INDEX idx_fecha (fecha),
    INDEX idx_proveedor (proveedor_id),
    INDEX idx_mes (mes)
);