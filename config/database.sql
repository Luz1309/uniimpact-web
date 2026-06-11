-- ============================================
-- UNIIMPACT – Script de Base de Datos MySQL
-- ============================================

CREATE DATABASE IF NOT EXISTS uniimpact_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE uniimpact_db;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  ciudad VARCHAR(100),
  foto_perfil VARCHAR(255) DEFAULT NULL,
  rol ENUM('usuario', 'admin') DEFAULT 'usuario',
  activo TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de campañas
CREATE TABLE IF NOT EXISTS campanas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  descripcion TEXT,
  descripcion_corta VARCHAR(300),
  imagen VARCHAR(255),
  categoria ENUM('ambiental', 'social', 'caridad', 'educacion', 'salud') DEFAULT 'social',
  meta_donacion DECIMAL(12,2) DEFAULT 0,
  total_recaudado DECIMAL(12,2) DEFAULT 0,
  fecha_inicio DATE,
  fecha_fin DATE,
  estado ENUM('activa', 'finalizada', 'pausada') DEFAULT 'activa',
  destacada TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de donaciones
CREATE TABLE IF NOT EXISTS donaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT,
  campana_id INT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  metodo_pago VARCHAR(50) DEFAULT 'tarjeta',
  mensaje TEXT,
  anonima TINYINT(1) DEFAULT 0,
  estado ENUM('pendiente', 'completada', 'cancelada') DEFAULT 'completada',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE CASCADE
);

-- Tabla de proyectos (exclusivo para usuarios registrados)
CREATE TABLE IF NOT EXISTS proyectos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  descripcion TEXT,
  imagen VARCHAR(255),
  categoria VARCHAR(100),
  estado ENUM('en_progreso', 'completado', 'planeacion') DEFAULT 'en_progreso',
  progreso INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de participación en proyectos (usuarios registrados)
CREATE TABLE IF NOT EXISTS participaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  proyecto_id INT NOT NULL,
  rol VARCHAR(100) DEFAULT 'voluntario',
  fecha_union TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

INSERT INTO campanas (titulo, descripcion_corta, descripcion, categoria, meta_donacion, total_recaudado, fecha_inicio, fecha_fin, destacada) VALUES
('Reforestación Urbana 2025', 'Plantamos 20,000 árboles nativos en zonas urbanas de México', 'Este proyecto busca mejorar la calidad del aire y los espacios verdes en ciudades mexicanas, involucrando a empresas y voluntarios para plantar 20,000 árboles nativos durante 2025.', 'ambiental', 500000.00, 187450.00, '2025-01-15', '2025-12-31', 1),
('Despensas para Familias Vulnerables', 'Apoyamos a familias en situación de pobreza extrema', 'Campaña de caridad orientada a entregar despensas básicas a familias de escasos recursos en zonas marginadas del país, en coordinación con bancos de alimentos locales.', 'caridad', 200000.00, 143200.00, '2025-02-01', '2025-08-31', 1),
('Educación Digital en Comunidades', 'Llevamos tecnología y educación a comunidades rurales', 'Proveemos dispositivos, conectividad y capacitación tecnológica a niños y jóvenes en comunidades rurales de México que no tienen acceso a herramientas digitales.', 'educacion', 350000.00, 89000.00, '2025-03-01', '2025-11-30', 0),
('Limpieza de Playas y Ríos', 'Jornadas de limpieza en ecosistemas acuáticos críticos', 'Organizamos brigadas de voluntarios para limpiar playas y ríos contaminados, retirando toneladas de residuos plásticos y sensibilizando a las comunidades sobre el cuidado del agua.', 'ambiental', 150000.00, 62500.00, '2025-04-01', '2025-10-31', 0);

INSERT INTO proyectos (titulo, descripcion, categoria, estado, progreso) VALUES
('Atlas de Biodiversidad Urbana', 'Mapeamos especies de flora y fauna en áreas urbanas para crear el primer atlas digital de biodiversidad de ciudades mexicanas. Abierto a participación ciudadana.', 'Ciencia ciudadana', 'en_progreso', 45),
('Red de Huertos Comunitarios', 'Creamos una red de huertos comunitarios en colonias populares para fomentar la seguridad alimentaria, el compostaje y la conexión vecinal.', 'Alimentación sostenible', 'en_progreso', 70),
('Programa Líderes de Impacto', 'Formamos a jóvenes de 18-25 años en liderazgo social, gestión de proyectos y comunicación para el cambio, con mentorías de profesionales del sector.', 'Formación', 'planeacion', 15);
