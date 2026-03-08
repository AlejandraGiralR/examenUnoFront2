const { getPool } = require("./connection")

const initializeDatabase = async () => {
  try {
    const pool = getPool()
    const connection = await pool.getConnection()

    // Crear tabla productos
    await connection.query(`
      CREATE TABLE IF NOT EXISTS productos (
        id INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        descripcion VARCHAR(255),
        precio DECIMAL(10, 2) NOT NULL,
        stock INT NOT NULL DEFAULT 0,
        imagen VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_nombre (nombre)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    // Crear tabla clientes
    await connection.query(`
      CREATE TABLE IF NOT EXISTS clientes (
        id_cliente INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        apellido VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        celular VARCHAR(20) NOT NULL,
        direccion VARCHAR(150) NOT NULL,
        direccion2 VARCHAR(150),
        descripcion VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    // Crear tabla roles (usuarios)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        rol VARCHAR(50) NOT NULL,
        usuario VARCHAR(50) NOT NULL UNIQUE,
        contrasena VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    // Crear tabla pedidos
    await connection.query(`
      CREATE TABLE IF NOT EXISTS pedido (
        id INT PRIMARY KEY AUTO_INCREMENT,
        id_cliente INT NOT NULL,
        descuento DECIMAL(10, 2) DEFAULT 0,
        metodo_pago VARCHAR(50) NOT NULL,
        aumento DECIMAL(10, 2) DEFAULT 0,
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (id_cliente) REFERENCES clientes (id_cliente) ON DELETE CASCADE,
        INDEX idx_cliente (id_cliente)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    // Crear tabla detalle_pedido
    await connection.query(`
      CREATE TABLE IF NOT EXISTS detalle_pedido (
        id INT PRIMARY KEY AUTO_INCREMENT,
        id_pedido INT NOT NULL,
        id_producto INT NOT NULL,
        precio DECIMAL(10, 2) NOT NULL,
        cantidad INT NOT NULL,
        FOREIGN KEY (id_pedido) REFERENCES pedido (id) ON DELETE CASCADE,
        FOREIGN KEY (id_producto) REFERENCES productos (id) ON DELETE CASCADE,
        INDEX idx_pedido (id_pedido),
        INDEX idx_producto (id_producto)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    // Sincronizar los 12 productos del restaurant con sus IDs exactos (1-12)
    // Se usa ON DUPLICATE KEY UPDATE para funcionar aunque ya haya productos en la BD
    const productosRestaurant = [
      [1,  "Tasty Burger",          "Deliciosa hamburguesa clásica",           10.50,  50, "./images/b1.png"],
      [2,  "Onion Burger",          "Hamburguesa con cebolla caramelizada",     5.60,  50, "./images/b2.png"],
      [3,  "Classic Burger",        "La hamburguesa clásica de siempre",        3.20,  50, "./images/b3.png"],
      [4,  "Best Burger",           "La mejor hamburguesa del menú",            1.50,  50, "./images/b4.png"],
      [5,  "Chesse Burger",         "Hamburguesa con queso doble",              6.50,  50, "./images/b5.png"],
      [6,  "Tasty Burger Deluxe",   "Hamburguesa deluxe premium",               2.30,  50, "./images/b6.png"],
      [7,  "Chesse Burger Premium", "Hamburguesa premium con queso extra",      1.20,  50, "./images/b7.png"],
      [8,  "Delicious Burger",      "Hamburguesa suprema deliciosa",           10.50,  50, "./images/b8.png"],
      [9,  "Italian Pizza",         "Pizza italiana al horno de leña",          6.50,  30, "./images/p1.png"],
      [10, "Fried Chicken",         "Pollo frito crujiente con especias",      20.30,  30, "./images/p2.png"],
      [11, "Tasty Fries",           "Papas fritas crujientes con sal marina",   1.20, 100, "./images/p3.png"],
      [12, "Pizza Slice",           "Porción de pizza especial del día",        3.20,  50, "./images/p4.png"],
    ]

    for (const [id, nombre, descripcion, precio, stock, imagen] of productosRestaurant) {
      await connection.query(
        `INSERT INTO productos (id, nombre, descripcion, precio, stock, imagen)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           nombre = VALUES(nombre),
           descripcion = VALUES(descripcion),
           precio = VALUES(precio),
           stock = VALUES(stock),
           imagen = VALUES(imagen)`,
        [id, nombre, descripcion, precio, stock, imagen],
      )
    }
    console.log("✅ Productos del restaurant sincronizados (12 productos)")

    // Insertar usuarios y clientes de ejemplo
    const [users] = await connection.query("SELECT COUNT(*) as count FROM roles")
    if (users[0].count === 0) {
      // Usuario administrador por defecto
      await connection.query("INSERT INTO roles (rol, usuario, contrasena) VALUES (?, ?, ?)", [
        "administrador",
        "admin",
        "admin12345",
      ])

      // Usuario vendedor
      await connection.query("INSERT INTO roles (rol, usuario, contrasena) VALUES (?, ?, ?)", [
        "vendedor",
        "vendedor",
        "vendedor123",
      ])

      // Clientes de ejemplo
      await connection.query(
        "INSERT INTO clientes (nombre, apellido, email, celular, direccion, direccion2, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          "Alan",
          "Brito",
          "alambre@gmail.com",
          "323399999",
          "Calle ciega 123",
          "Edi. Castilla",
          "dejar el pedido en la porteria",
        ],
      )

      await connection.query(
        "INSERT INTO clientes (nombre, apellido, email, celular, direccion, direccion2, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          "Zoyla",
          "Vaca",
          "vacalola@gmail.com",
          "322131444",
          "Cra no se meta 12",
          "casa 2",
          "tocar el timbre 2 veces",
        ],
      )

      console.log("✅ Usuarios y clientes de ejemplo insertados")
    }

    connection.release()
    console.log("✅ Base de datos MySQL inicializada correctamente")
  } catch (error) {
    console.error("❌ Error al inicializar la base de datos:", error.message)
    process.exit(1)
  }
}

module.exports = { initializeDatabase }
