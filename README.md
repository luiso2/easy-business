# Easy Business Subscription

Plataforma completa para que cualquier negocio pueda crear y gestionar su programa de subscripciones compatible con Shopify, WooCommerce y Stripe.

## 🚀 Características

### Para Super Admins del Negocio:
- ✅ **Panel de Administración Completo**: Dashboard con métricas y analytics
- ✅ **Gestión de Branding**: Logo, colores, configuración visual
- ✅ **Gestión de Empleados**: CRUD completo con permisos personalizados
- ✅ **Configuración de APIs**: Stripe, Shopify, WooCommerce
- ✅ **Configuración SMTP**: Para envío de emails personalizados
- ✅ **Gestión de Suscripciones**: Ver y administrar todas las suscripciones
- ✅ **Gestión de Cupones**: Crear y administrar cupones de descuento

### Para Empleados:
- ✅ **Acceso Controlado**: Permisos específicos según rol
- ✅ **Gestión de Clientes**: Visualizar y gestionar clientes
- ✅ **Creación de Cupones**: Generar cupones según permisos
- ✅ **Portal Simplificado**: Interfaz optimizada para empleados

### Para Clientes:
- ✅ **Landing Page Personalizada**: Con branding del negocio
- ✅ **Portal de Suscripción**: Gestión de su cuenta y suscripción
- ✅ **Integración con Stripe**: Pagos seguros y automáticos

## 🛠 Stack Tecnológico

- **Frontend & Backend**: Next.js 15 con App Router
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT con bcrypt
- **Pagos**: Stripe
- **E-commerce**: Shopify & WooCommerce APIs
- **Emails**: Nodemailer
- **UI**: Tailwind CSS
- **TypeScript**: Tipado completo

## 📦 Instalación

### Prerrequisitos

- Node.js 18 o superior
- PostgreSQL 13 o superior
- npm o yarn

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo y configura tus variables:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus configuraciones:

```env
# Database (Configuración actual)
DATABASE_URL=postgres://postgres:Atec2019chino@168.231.92.67:4545/easy-bussiness-subscription?sslmode=disable

# JWT
JWT_SECRET=tu-clave-secreta-super-segura
JWT_EXPIRES_IN=7d

# Stripe (Claves de prueba)
STRIPE_SECRET_KEY=sk_test_tu_clave_secreta_de_stripe
STRIPE_PUBLISHABLE_KEY=pk_test_tu_clave_publica_de_stripe
STRIPE_WEBHOOK_SECRET=whsec_tu_webhook_secret

# Email SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-app-password
```

### 3. Configurar la Base de Datos

✅ **Base de datos ya configurada**: `easy-bussiness-subscription` en servidor remoto PostgreSQL

Ejecuta las migraciones (ya ejecutadas exitosamente):

```bash
npm run db:migrate
```

### 4. Ejecutar el proyecto

```bash
npm run dev
```

El proyecto estará disponible en: **http://localhost:3002** (puerto 3000 ocupado)

## 🗄 Estructura de la Base de Datos

### Tablas Principales:

- **businesses**: Información de cada negocio (tenant)
- **users**: Super admins y empleados
- **customers**: Clientes finales
- **subscriptions**: Suscripciones de Stripe
- **coupons**: Cupones para Shopify/WooCommerce

### Modelo Multitenant:

Cada negocio es un tenant independiente con sus propios:
- Empleados y permisos
- Clientes y suscripciones
- Configuración de APIs
- Branding personalizado

## 🔐 Sistema de Autenticación

### Roles:
- **super_admin**: Acceso completo al negocio
- **employee**: Acceso limitado según permisos

### Permisos Disponibles:
- `manage_coupons`: Gestionar cupones
- `view_subscriptions`: Ver suscripciones
- `manage_customers`: Gestionar clientes
- `view_reports`: Ver reportes

## 📚 API Endpoints

### Autenticación:
- `POST /api/auth/register` - Registro de negocio
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/me` - Información del usuario
- `POST /api/auth/logout` - Cerrar sesión

### Gestión de Empleados:
- `GET /api/employees` - Listar empleados
- `POST /api/employees` - Crear empleado
- `PUT /api/employees/[id]` - Actualizar empleado
- `DELETE /api/employees/[id]` - Eliminar empleado

### Configuración de Negocio:
- `GET /api/business/settings` - Obtener configuración
- `PUT /api/business/settings` - Actualizar configuración

## 🌐 Integraciones

### Stripe
- Gestión de suscripciones
- Procesamiento de pagos
- Webhooks para sincronización

### Shopify
- Creación de cupones
- Sincronización de productos
- Gestión de clientes

### WooCommerce
- API REST para cupones
- Sincronización de pedidos
- Gestión de productos

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm start` - Servidor de producción
- `npm run lint` - Linter
- `npm run db:migrate` - Ejecutar migraciones
- `npm run db:seed` - Datos de prueba

## 📝 Estado del Proyecto

### ✅ Completado:
- [x] Estructura del monorepo con Next.js
- [x] Sistema de autenticación completo
- [x] Base de datos y migraciones
- [x] Panel de administración
- [x] Gestión de empleados
- [x] APIs base configuradas

### 🚧 En Desarrollo:
- [ ] Integración completa con Stripe
- [ ] Integración con Shopify
- [ ] Integración con WooCommerce
- [ ] Portal de empleados
- [ ] Landing pages de clientes

### 🔮 Próximas Funcionalidades:
- [ ] Dashboard de analytics avanzado
- [ ] Sistema de notificaciones
- [ ] Reportes PDF
- [ ] App móvil

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

Hecho con ❤️ para simplificar la gestión de suscripciones de negocios.
