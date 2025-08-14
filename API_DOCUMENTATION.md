# ZenFlow Medical Platform - API Documentation

## 📋 Información General

- **Base URL**: `http://localhost:3000`
- **Versión**: 1.0.0
- **Formato de respuesta**: JSON
- **Autenticación**: JWT Bearer Token

## 🔐 Autenticación

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@zenflow.com",
  "password": "admin123"
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Administrador Principal",
      "email": "admin@zenflow.com",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

### Obtener usuario actual
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Cambiar contraseña
```http
POST /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "admin123",
  "newPassword": "newpassword123"
}
```

## 👨‍⚕️ Panel de Administrador

### Listar médicos
```http
GET /api/admin/doctors?page=1&limit=10&search=cardio&status=active
Authorization: Bearer <admin_token>
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "doctors": [
      {
        "id": "uuid",
        "name": "Dr. Juan Pérez",
        "email": "juan.perez@zenflow.com",
        "specialty": "Cardiología",
        "phone_number": "+1234567890",
        "account_status": "active",
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### Crear médico
```http
POST /api/admin/doctors
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Dr. Ana Martínez",
  "email": "ana.martinez@zenflow.com",
  "password": "password123",
  "specialty": "Neurología",
  "phone_number": "+1234567897",
  "subscription_end_date": "2024-12-31"
}
```

### Actualizar estado de médico
```http
PUT /api/admin/doctors/:id/status
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "suspended"
}
```

### Estadísticas del sistema
```http
GET /api/admin/stats
Authorization: Bearer <admin_token>
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "doctors": {
        "total": 25,
        "active": 20,
        "suspended": 3,
        "pending": 2
      },
      "specialties": {
        "Cardiología": 5,
        "Pediatría": 8,
        "Dermatología": 3
      }
    }
  }
}
```

## 🏥 Panel de Médico

### Obtener perfil
```http
GET /api/doctor/profile
Authorization: Bearer <doctor_token>
```

### Actualizar perfil
```http
PUT /api/doctor/profile
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "name": "Dr. Juan Pérez Actualizado",
  "phone_number": "+1234567899"
}
```

### Listar pacientes
```http
GET /api/doctor/patients?page=1&limit=10&search=ana
Authorization: Bearer <doctor_token>
```

### Crear paciente
```http
POST /api/doctor/patients
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "full_name": "María González",
  "id_card": "E123456789",
  "phone_number": "+1234567898",
  "email": "maria.gonzalez@email.com",
  "date_of_birth": "1990-08-15",
  "medical_history": "Alergia a penicilina"
}
```

### Listar citas
```http
GET /api/doctor/appointments?page=1&limit=10&status=scheduled&start_date=2024-01-01
Authorization: Bearer <doctor_token>
```

### Crear cita
```http
POST /api/doctor/appointments
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "patient_id": "patient-uuid",
  "appointment_date": "2024-01-15T10:00:00.000Z",
  "reason": "Consulta de seguimiento",
  "status": "scheduled"
}
```

### Actualizar estado de cita
```http
PUT /api/doctor/appointments/:id/status
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "status": "completed"
}
```

### Citas de hoy
```http
GET /api/doctor/appointments/today
Authorization: Bearer <doctor_token>
```

### Estadísticas del dashboard
```http
GET /api/doctor/dashboard/stats
Authorization: Bearer <doctor_token>
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "doctor": {
        "totalPatients": 45,
        "totalAppointments": 120,
        "appointmentsByStatus": {
          "scheduled": 15,
          "confirmed": 8,
          "completed": 95,
          "cancelled": 2
        },
        "todayAppointments": 3,
        "weekAppointments": 12,
        "totalMedicalRecords": 89
      },
      "patients": {
        "totalPatients": 45,
        "newThisMonth": 5,
        "withAppointments": 12,
        "ageGroups": {
          "18_30": 8,
          "31_50": 20,
          "51_65": 12,
          "mayor_65": 5
        }
      }
    }
  }
}
```

### Listar expedientes médicos
```http
GET /api/doctor/medical-records?page=1&limit=10&patient_id=patient-uuid
Authorization: Bearer <doctor_token>
```

### Crear expediente médico
```http
POST /api/doctor/medical-records
Authorization: Bearer <doctor_token>
Content-Type: application/json

{
  "patient_id": "patient-uuid",
  "date": "2024-01-10",
  "diagnosis": "Hipertensión arterial",
  "treatment": "Enalapril 10mg diario",
  "attachments_url": ["https://example.com/file1.pdf"]
}
```

## 🔌 WebSockets

### Conectar al servidor
```javascript
const socket = io('http://localhost:3000');
```

### Unirse a sala de médico
```javascript
socket.emit('join_doctor_room', 'doctor-uuid');
```

### Unirse a sala de administrador
```javascript
socket.emit('join_admin_room');
```

### Escuchar notificaciones

**Nueva cita:**
```javascript
socket.on('new_appointment_notification', (data) => {
  console.log('Nueva cita:', data);
  // data: { type: 'new_appointment', data: {...}, timestamp: '...' }
});
```

**Actualización de estado de cuenta:**
```javascript
socket.on('account_status_update', (data) => {
  console.log('Estado actualizado:', data);
  // data: { type: 'account_status_update', status: 'suspended', timestamp: '...' }
});
```

**Notificaciones administrativas:**
```javascript
socket.on('admin_notification', (data) => {
  console.log('Notificación admin:', data);
  // data: { type: 'doctor_created', data: {...}, timestamp: '...' }
});
```

## 📊 Health Check

### Verificar estado del servidor
```http
GET /health
```

**Respuesta:**
```json
{
  "success": true,
  "message": "ZenFlow Medical Platform está funcionando correctamente",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development",
  "database": "connected"
}
```

## 🚨 Códigos de Error

### Errores de autenticación
- `401` - Token no válido o expirado
- `403` - Acceso denegado (permisos insuficientes)

### Errores de validación
- `400` - Datos de entrada inválidos
- `422` - Error de validación específico

### Errores de base de datos
- `404` - Recurso no encontrado
- `409` - Conflicto (registro duplicado)

### Errores del servidor
- `500` - Error interno del servidor
- `503` - Servicio no disponible

## 📝 Ejemplos de Uso

### Flujo completo de creación de cita

1. **Login del médico:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "juan.perez@zenflow.com", "password": "doctor123"}'
```

2. **Crear paciente:**
```bash
curl -X POST http://localhost:3000/api/doctor/patients \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Carlos Ruiz",
    "id_card": "F987654321",
    "phone_number": "+1234567899",
    "email": "carlos.ruiz@email.com"
  }'
```

3. **Crear cita:**
```bash
curl -X POST http://localhost:3000/api/doctor/appointments \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": "patient-uuid",
    "appointment_date": "2024-01-20T14:00:00.000Z",
    "reason": "Primera consulta"
  }'
```

### Flujo de administración

1. **Login del administrador:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@zenflow.com", "password": "admin123"}'
```

2. **Crear médico:**
```bash
curl -X POST http://localhost:3000/api/admin/doctors \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Laura Sánchez",
    "email": "laura.sanchez@zenflow.com",
    "password": "password123",
    "specialty": "Ginecología",
    "phone_number": "+1234567890"
  }'
```

3. **Ver estadísticas:**
```bash
curl -X GET http://localhost:3000/api/admin/stats \
  -H "Authorization: Bearer <admin_token>"
```

## 🔧 Configuración de Desarrollo

### Variables de entorno requeridas
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=zenflow_medical
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:3000
```

### Inicializar base de datos
```bash
npm run init-db
```

### Ejecutar en desarrollo
```bash
npm run dev
```

## 📚 Recursos Adicionales

- [README.md](./README.md) - Documentación completa del proyecto
- [Esquema de base de datos](./src/config/schema.sql) - Estructura de la BD
- [Script de inicialización](./scripts/init-db.js) - Datos de ejemplo
