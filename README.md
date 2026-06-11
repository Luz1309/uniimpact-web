# UNIIMPACT – Plataforma Web

Plataforma de campañas sociales, caridad y donaciones con autenticación por JWT y MySQL.

---

## Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Backend**: Node.js + Express
- **Base de datos**: MySQL 8+
- **Autenticación**: JWT (JSON Web Tokens) + cookies httpOnly
- **Seguridad**: bcryptjs para contraseñas

---

## Instalación paso a paso

### 1. Requisitos previos
- Node.js 18+ instalado
- MySQL 8+ corriendo
- npm instalado

### 2. Clonar y preparar el proyecto
```bash
# Entra a la carpeta del proyecto
cd uniimpact

# Instala dependencias
npm install
```

### 3. Configurar base de datos MySQL
```bash
# Entra a MySQL
mysql -u root -p

# Ejecuta el script de base de datos
source config/database.sql
```

O desde la línea de comandos:
```bash
mysql -u root -p < config/database.sql
```

### 4. Configurar variables de entorno
Edita el archivo `.env` con tus datos reales:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=TU_PASSWORD_REAL
DB_NAME=uniimpact_db
JWT_SECRET=una_clave_muy_larga_y_secreta_aqui
SESSION_SECRET=otra_clave_secreta_para_sesiones
PORT=3000
```

### 5. Iniciar el servidor
```bash
# Producción
npm start

# Desarrollo (recarga automática)
npm run dev
```

### 6. Abrir en el navegador
```
http://localhost:3000
```

---

## Estructura del proyecto

```
uniimpact/
├── server.js              # Punto de entrada de Express
├── .env                   # Variables de entorno (no subir a git)
├── package.json
├── config/
│   ├── db.js              # Conexión a MySQL (pool)
│   └── database.sql       # Script para crear tablas + datos de ejemplo
├── middleware/
│   └── auth.js            # JWT: requireAuth, redirectIfAuth, etc.
├── routes/
│   ├── auth.js            # /login, /registro, /logout, /api/login, /api/registro
│   ├── dashboard.js       # /dashboard, /api/dashboard, /api/donar, /api/perfil
│   └── public.js          # /, /campanas, /api/campanas
└── public/
    ├── index.html         # Página de inicio (pública)
    ├── campanas.html      # Listado de campañas (pública)
    ├── login.html         # Formulario de login
    ├── registro.html      # Formulario de registro
    ├── dashboard.html     # Panel personal (solo usuarios registrados)
    ├── 404.html           # Página de error
    └── css/
        └── styles.css     # Estilos globales
```

---

## Páginas y acceso

| Página | URL | Acceso |
|--------|-----|--------|
| Inicio | `/` | Público |
| Campañas | `/campanas` | Público |
| Login | `/login` | Público (redirige si ya está logueado) |
| Registro | `/registro` | Público (redirige si ya está logueado) |
| Dashboard | `/dashboard` | **Solo usuarios registrados** |
| Logout | `/logout` | Cualquiera |

---

## APIs disponibles

### Públicas
- `GET /api/campanas` – Lista campañas activas
- `GET /api/campanas/:id` – Detalle de campaña
- `POST /api/donar-publico` – Donación sin cuenta

### Protegidas (requieren JWT)
- `GET /api/dashboard` – Datos del panel personal
- `POST /api/donar` – Donación con cuenta
- `POST /api/proyectos/unirse` – Unirse a proyecto
- `PUT /api/perfil` – Actualizar perfil

---

## Seguridad implementada

- Contraseñas hasheadas con bcrypt (12 rondas)
- JWT almacenado en cookie httpOnly (no accesible desde JS)
- Expiración de token en 7 días
- Rutas protegidas por middleware
- Validación de inputs en backend
- Consultas parametrizadas (prevención SQL injection)

---

## Notas para producción

1. Cambia `JWT_SECRET` y `SESSION_SECRET` por cadenas largas y aleatorias
2. Agrega HTTPS (certificado SSL)
3. Considera usar `helmet` y `cors` para mayor seguridad
4. Configura un proceso manager como `pm2`
