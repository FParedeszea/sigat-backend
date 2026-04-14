# SIGAT Backend — API REST Node.js

**Sistema de Gestión Administrativo - Casa Hogar**  
Stack: Node.js · Express · MySQL2 · JWT · bcryptjs

---

## 🚀 Instalación rápida

```bash
# 1. Instalar dependencias
npm install

# 2. Crear archivo de entorno
cp .env.example .env
# Edita .env con tus credenciales de MySQL y un JWT_SECRET seguro

# 3. Ejecutar el script SQL en MySQL Workbench
#    Abre sigat_database.sql y ejecútalo

# 4. Iniciar en desarrollo
npm run dev

# 5. Iniciar en producción
npm start
```

---

## 📁 Estructura del proyecto

```
sigat-backend/
├── src/
│   ├── app.js                        # Punto de entrada
│   ├── config/
│   │   └── db.js                     # Pool de conexiones MySQL
│   ├── controllers/
│   │   ├── auth.controller.js        # Login / logout / me
│   │   ├── usuarios.controller.js    # CRUD usuarios
│   │   ├── pacientes.controller.js   # CRUD pacientes y responsables
│   │   ├── personal.controller.js    # CRUD personal y cargos
│   │   ├── turnos.controller.js      # CRUD turnos
│   │   ├── facturacion.controller.js # Facturas y pagos
│   │   ├── finanzas.controller.js    # Ingresos y egresos
│   │   ├── dashboard.controller.js   # KPIs del negocio
│   │   └── marketing.controller.js   # Contactos e info institucional
│   ├── middlewares/
│   │   ├── auth.middleware.js        # JWT + control de roles
│   │   └── error.middleware.js       # Manejo de errores + validación
│   └── routes/
│       ├── auth.routes.js
│       ├── usuarios.routes.js
│       ├── pacientes.routes.js
│       ├── personal.routes.js
│       ├── turnos.routes.js
│       ├── facturacion.routes.js
│       ├── finanzas.routes.js
│       ├── dashboard.routes.js
│       └── marketing.routes.js
├── .env.example
├── package.json
└── README.md
```

---

## 🔐 Autenticación

Todas las rutas (excepto `/api/auth/login`) requieren header:

```
Authorization: Bearer <token>
```

### Roles disponibles
| Rol | Acceso |
|-----|--------|
| `Administrador` | Todo |
| `Administrativo` | Pacientes, turnos, facturación, finanzas, marketing |
| `Operativo` | Solo consulta (GET) |

---

## 📡 Endpoints

### Auth
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Iniciar sesión → devuelve token JWT |
| POST | `/api/auth/logout` | Cerrar sesión (registra log) |
| GET  | `/api/auth/me` | Datos del usuario autenticado |
| PUT  | `/api/auth/change-password` | Cambiar contraseña |

### Usuarios *(solo Administrador)*
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/usuarios` | Listar todos |
| GET    | `/api/usuarios/roles` | Listar roles |
| GET    | `/api/usuarios/:id` | Detalle |
| POST   | `/api/usuarios` | Crear usuario |
| PUT    | `/api/usuarios/:id` | Actualizar |
| DELETE | `/api/usuarios/:id` | Desactivar |

### Pacientes
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/pacientes?estado=Activo&search=Juan` | Listar con filtros |
| GET    | `/api/pacientes/:id` | Detalle |
| POST   | `/api/pacientes` | Registrar paciente |
| PUT    | `/api/pacientes/:id` | Actualizar |
| DELETE | `/api/pacientes/:id` | Dar de alta |
| GET    | `/api/pacientes/responsables` | Listar responsables |
| POST   | `/api/pacientes/responsables` | Registrar responsable |

### Personal
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/personal?activo=1&search=...` | Listar |
| GET    | `/api/personal/cargos` | Listar cargos |
| GET    | `/api/personal/:id` | Detalle |
| POST   | `/api/personal` | Registrar |
| PUT    | `/api/personal/:id` | Actualizar |
| DELETE | `/api/personal/:id` | Dar de baja |

### Turnos
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/turnos?fecha=2026-04-08` | Listar con filtros |
| GET    | `/api/turnos/hoy` | Turnos del día |
| GET    | `/api/turnos/tipos` | Tipos de turno |
| GET    | `/api/turnos/:id` | Detalle |
| POST   | `/api/turnos` | Asignar turno |
| PUT    | `/api/turnos/:id` | Actualizar |
| DELETE | `/api/turnos/:id` | Cancelar |

### Facturación
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/facturacion` | Listar facturas |
| GET    | `/api/facturacion/pendientes` | Facturas pendientes |
| GET    | `/api/facturacion/mes-actual` | Pagos del mes |
| GET    | `/api/facturacion/conceptos` | Conceptos de pago |
| GET    | `/api/facturacion/:id` | Detalle con ítems |
| POST   | `/api/facturacion` | Crear factura |
| PUT    | `/api/facturacion/:id/pago` | Registrar pago |

### Finanzas (Ingresos y Egresos)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/finanzas?tipo=Egreso&fecha_inicio=...` | Listar |
| GET    | `/api/finanzas/resumen-mensual` | Resumen últimos 24 meses |
| GET    | `/api/finanzas/categorias?tipo=Egreso` | Categorías |
| POST   | `/api/finanzas` | Registrar movimiento |
| PUT    | `/api/finanzas/:id` | Actualizar |
| DELETE | `/api/finanzas/:id` | Eliminar |

### Dashboard
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/dashboard` | KPIs: ocupación, turnos, finanzas |

### Marketing
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET    | `/api/marketing/contactos` | Listar contactos |
| POST   | `/api/marketing/contactos` | Registrar interesado |
| PUT    | `/api/marketing/contactos/:id` | Actualizar estado |
| DELETE | `/api/marketing/contactos/:id` | Eliminar |
| GET    | `/api/marketing/institucional` | Info institucional |
| PUT    | `/api/marketing/institucional/:clave` | Actualizar dato |

---

## 💡 Ejemplo de uso — Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "TuPasswordAqui"}'
```

Respuesta:
```json
{
  "ok": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id_usuario": 1,
    "nombres": "Administrador",
    "apellidos": "Sistema",
    "username": "admin",
    "rol": "Administrador"
  }
}
```

---

## 🔒 Notas de seguridad

- Cambia `JWT_SECRET` en `.env` por una cadena larga y aleatoria.
- El usuario `admin` creado por el script SQL tiene un `password_hash` de prueba. **Genera un hash real con bcrypt antes de usar en producción.**
- Las contraseñas se almacenan con bcrypt (12 rounds por defecto).
- Rate limiting activo: 10 intentos de login / 15 min por IP.
