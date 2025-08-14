# ZenFlow Medical Platform

Backend RESTful para plataforma médica multi-inquilino desarrollado con Node.js, Express y PostgreSQL.

## 🏥 Descripción

ZenFlow Medical Platform es una solución backend completa para la gestión de clínicas médicas multi-inquilino. Permite a los administradores gestionar médicos y a los médicos gestionar sus pacientes, citas y expedientes médicos.

## 🚀 Características

- **Autenticación JWT**: Sistema seguro de autenticación para médicos y administradores
- **Multi-inquilino**: Arquitectura que soporta múltiples clínicas/médicos
- **WebSockets**: Notificaciones en tiempo real para citas y actualizaciones
- **Validación robusta**: Validación de datos de entrada con express-validator
- **Seguridad**: Middleware de seguridad con helmet, rate limiting y CORS
- **Base de datos PostgreSQL**: Esquema optimizado con índices y triggers
- **API RESTful**: Endpoints bien estructurados y documentados
- **Logging**: Sistema de logging para desarrollo y producción

## 🛠️ Tecnologías

- **Node.js** - Runtime de JavaScript
- **Express.js** - Framework web
- **PostgreSQL** - Base de datos relacional
- **Socket.io** - WebSockets para tiempo real
- **JWT** - Autenticación basada en tokens
- **bcrypt** - Hash de contraseñas
- **express-validator** - Validación de datos
- **helmet** - Seguridad HTTP
- **morgan** - Logging de requests

## 📁 Estructura del Proyecto

```
src/
├── config/           # Configuraciones
│   ├── database.js   # Configuración de PostgreSQL
│   ├── jwt.js        # Configuración de JWT
│   ├── websocket.js  # Configuración de WebSocket
│   └── schema.sql    # Esquema de la base de datos
├── controllers/      # Controladores
│   ├── authController.js
│   ├── adminController.js
│   └── doctorController.js
├── middleware/       # Middlewares
│   ├── auth.js       # Autenticación y autorización
│   └── validation.js # Validación de datos
├── models/          # Modelos de datos
│   ├── Administrator.js
│   ├── Doctor.js
│   ├── Patient.js
│   ├── Appointment.js
│   └── MedicalRecord.js
├── routes/          # Rutas de la API
│   ├── authRoutes.js
│   ├── adminRoutes.js
│   └── doctorRoutes.js
└── app.js          # Archivo principal
```

## 🗄️ Esquema de Base de Datos

### Tablas Principales

- **administrators**: Gestión de administradores del sistema
- **doctors**: Información de médicos registrados
- **patients**: Pacientes asociados a médicos
- **appointments**: Citas médicas programadas
- **medical_records**: Expedientes médicos de pacientes

### Características del Esquema

- UUIDs como claves primarias
- Índices optimizados para consultas frecuentes
- Triggers para actualización automática de timestamps
- Constraints de integridad referencial
- Enums para estados y tipos

## 🔐 Autenticación y Autorización

### Tipos de Usuario

1. **Administradores**: Acceso completo al sistema
2. **Médicos**: Acceso limitado a sus pacientes y datos

### Middleware de Autenticación

- Verificación de tokens JWT
- Validación de roles y permisos
- Verificación de estado de cuenta activa

## 📡 API Endpoints

### Autenticación
- `POST /api/auth/login` - Login de usuarios
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/change-password` - Cambiar contraseña

### Panel de Administrador
- `GET /api/admin/doctors` - Listar médicos
- `POST /api/admin/doctors` - Crear médico
- `PUT /api/admin/doctors/:id/status` - Actualizar estado de médico
- `GET /api/admin/stats` - Estadísticas del sistema

### Panel de Médico
- `GET /api/doctor/profile` - Perfil del médico
- `GET /api/doctor/patients` - Listar pacientes
- `POST /api/doctor/patients` - Crear paciente
- `GET /api/doctor/appointments` - Listar citas
- `POST /api/doctor/appointments` - Crear cita
- `GET /api/doctor/dashboard/stats` - Estadísticas del dashboard

## 🔌 WebSockets

### Eventos Disponibles

- `new_appointment_notification`: Notificación de nueva cita
- `account_status_update`: Actualización de estado de cuenta
- `admin_notification`: Notificaciones administrativas

### Salas de Notificación

- `doctor_{doctorId}`: Sala específica para cada médico
- `admin_room`: Sala para administradores

## 🚀 Instalación

### Prerrequisitos

- Node.js (v14 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd zenflow-medical-backend
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp env.example .env
   # Editar .env con tus configuraciones
   ```

4. **Configurar base de datos**
   ```bash
   # Crear base de datos PostgreSQL
   createdb zenflow_medical
   
   # Ejecutar esquema
   psql -d zenflow_medical -f src/config/schema.sql
   ```

5. **Iniciar el servidor**
   ```bash
   # Desarrollo
   npm run dev
   
   # Producción
   npm start
   ```

## ⚙️ Configuración

### Variables de Entorno

```env
# Servidor
PORT=3000
NODE_ENV=development

# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=zenflow_medical
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch
```

## 📊 Monitoreo

### Health Check
- `GET /health` - Estado del servidor y base de datos

### Logs
- Desarrollo: Morgan en modo 'dev'
- Producción: Morgan en modo 'combined'

## 🔒 Seguridad

- **Helmet**: Headers de seguridad HTTP
- **Rate Limiting**: Protección contra ataques de fuerza bruta
- **CORS**: Configuración de origen permitido
- **bcrypt**: Hash seguro de contraseñas
- **JWT**: Tokens de autenticación seguros
- **Validación**: Sanitización de datos de entrada

## 📈 Escalabilidad

- **Pool de conexiones**: Gestión eficiente de conexiones a BD
- **Índices optimizados**: Consultas rápidas
- **Arquitectura modular**: Fácil mantenimiento y extensión
- **Rate limiting**: Protección contra sobrecarga

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Soporte

Para soporte técnico o preguntas, contactar a:
- Email: support@zenflow.com
- Documentación: [docs.zenflow.com](https://docs.zenflow.com)

## 🔄 Changelog

### v1.0.0
- Implementación inicial del backend
- Sistema de autenticación JWT
- Gestión completa de médicos y pacientes
- Sistema de citas médicas
- WebSockets para notificaciones en tiempo real
- API RESTful completa
- Documentación completa
