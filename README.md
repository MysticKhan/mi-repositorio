# 🏆 Copa UNC - Plataforma Oficial

Plataforma web para gestionar la Copa UNC (Universidad Nacional de Concepción) con sistema de autenticación RBAC, gestión de organizaciones, deportes y resultados con lógica de podio acumulativo.

## 🚀 Stack Tecnológico

- **Framework**: Next.js 14+ (App Router)
- **Lenguaje**: TypeScript (Strict Mode)
- **UI**: Tailwind CSS v4 + Shadcn/UI
- **DB**: PostgreSQL + Prisma ORM v7
- **Autenticación**: NextAuth v5 (Beta) con roles ADMIN/USER
- **Formularios**: React Hook Form + Zod
- **Iconos**: Lucide React

## 📋 Requisitos Previos

- Node.js 20.x o superior
- PostgreSQL 14.x o superior
- npm o yarn

## 🛠️ Instalación y Configuración

### 1. Clonar y configurar dependencias

```bash
cd copa-unc
npm install
```

### 2. Configurar Base de Datos

Crea una base de datos PostgreSQL:

```sql
CREATE DATABASE copa_unc;
```

Edita el archivo `.env` con tus credenciales:

```env
DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/copa_unc?schema=public"
NEXTAUTH_SECRET="tu-secret-super-seguro-cambialo-en-produccion"
NEXTAUTH_URL="http://localhost:3000"
```

**Genera un secret seguro** para producción:
```bash
openssl rand -base64 32
```

### 3. Ejecutar Migraciones y Seed

```bash
# Genera el cliente de Prisma
npx prisma generate

# Empuja el schema a la base de datos
npx prisma db push

# Pobla la base de datos con datos iniciales
npx prisma db seed
```

El seed creará:
- **Usuario Admin**: `admin@copaunc.edu.py` / `admin123`
- **11 Organizaciones**: Facultades, Carreras y Filiales
- **8 Deportes**: Futsal, Volley, Handball, Natación, Ajedrez, Ping Pong, Carrera 100m, Salto Largo
- **2 Eventos de Ejemplo**

### 4. Ejecutar en Desarrollo

```bash
npm run dev
```

Accede a [http://localhost:3000](http://localhost:3000)

## 🔐 Sistema de Autenticación y Roles

### Roles Implementados

- **ADMIN**: Acceso completo al panel de administración
- **USER**: Solo lectura del sitio público

### Protección de Rutas

El middleware (`middleware.ts`) protege automáticamente todas las rutas `/admin/*`:
- Usuarios no autenticados → Redirigidos al login
- Usuarios con rol USER → Redirigidos al home
- Solo usuarios con rol ADMIN pueden acceder

### Estructura de Autorizaciones

```typescript
// En cualquier Server Component
import { auth } from "@/lib/auth"

export default async function Page() {
  const session = await auth()
  
  if (session?.user.role === "ADMIN") {
    // Mostrar contenido solo para admins
  }
}
```

## 📦 Módulos Implementados

### ✅ Módulo: Gestión de Organizaciones

**Ubicación**: `/admin/organizations`

**Funcionalidades**:
- ✅ Formulario con React Hook Form + Zod para crear organizaciones
- ✅ Select para tipo de organización (FACULTY/CAREER/BRANCH)
- ✅ Validación del lado del servidor con chequeo de rol ADMIN
- ✅ Tabla de datos con todas las organizaciones
- ✅ Eliminación de organizaciones (server action)
- ✅ Visualización de logos, puntos totales y badges por tipo

**Server Actions**:
- `createOrganization`: Crea una nueva organización (solo ADMIN)
- `getOrganizations`: Obtiene todas las organizaciones ordenadas por puntaje
- `deleteOrganization`: Elimina una organización (solo ADMIN)

### Componentes UI Creados

**Componente**: `AddOrganizationForm`
- Formulario modal (Dialog) con validación
- Campos: Nombre, Nombre Corto, Tipo (Select), Logo URL
- Feedback de errores en español
- Loading state con spinner
- Tema Copa UNC (colores fire/orange)

## 🎨 Tema Visual Copa UNC

Colores definidos en `app/globals.css`:

```css
--color-unc-fire: #FF3D00    /* Rojo Fuego */
--color-unc-orange: #FF9100  /* Naranja */
--color-unc-yellow: #FFD600  /* Amarillo */
--color-unc-white: #FFFFFF   /* Blanco */
```

Uso en componentes:
```tsx
<Button className="bg-unc-fire hover:bg-unc-orange">
  Acción
</Button>
```

## 📂 Estructura del Proyecto

```
copa-unc/
├── app/
│   ├── actions/
│   │   └── organizations.ts        # Server Actions
│   ├── admin/
│   │   ├── layout.tsx              # Layout protegido con RBAC
│   │   ├── page.tsx                # Redirect a /organizations
│   │   └── organizations/
│   │       └── page.tsx            # Gestión de organizaciones
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts        # NextAuth API routes
│   ├── globals.css                 # Estilos globales + tema UNC
│   ├── layout.tsx                  # Root layout
│   └── page.tsx                    # Home pública
├── components/
│   ├── admin/
│   │   └── add-organization-form.tsx
│   └── ui/                         # Shadcn/UI components
├── lib/
│   ├── auth.ts                     # Configuración NextAuth
│   └── prisma.ts                   # Cliente Prisma Singleton
├── prisma/
│   ├── schema.prisma               # Modelado de datos
│   └── seed.ts                     # Datos iniciales
├── types/
│   └── next-auth.d.ts              # Type extensions NextAuth
├── middleware.ts                   # Protección de rutas
└── package.json
```

## 🗄️ Modelo de Datos

### Organizaciones Competidoras

```prisma
model Organization {
  id          String           @id @default(cuid())
  name        String           @unique
  shortName   String?
  logoUrl     String?
  type        OrganizationType // FACULTY | CAREER | BRANCH
  totalPoints Int              @default(0)
}
```

### Tipos de Organización

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| **FACULTY** | Facultades Unificadas | FACET, Medicina, Agrarias |
| **CAREER** | Carreras Independientes | Informática, Contaduría |
| **BRANCH** | Filiales | Filial Horqueta |

## 🔧 Comandos Útiles

```bash
# Desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar producción
npm start

# Ver base de datos con Prisma Studio
npx prisma studio

# Resetear base de datos (¡CUIDADO!)
npx prisma db push --force-reset

# Generar migraciones (si usas migrations folder)
npx prisma migrate dev

# Ver schema actualizado
npx prisma format
```

## 📝 Próximos Módulos a Implementar

- [ ] Gestión de Sports (Deportes)
- [ ] Gestión de Fixture Events (Calendario)
- [ ] Registro de Resultados de Partidos
- [ ] Registro de Resultados Individuales (con podio acumulativo)
- [ ] Leaderboard en tiempo real
- [ ] Sistema de notificaciones
- [ ] Export a PDF/Excel

## 🐛 Troubleshooting

### Error: "Cannot find module '@prisma/client'"

```bash
npx prisma generate
```

### Error: "Database connection failed"

Verifica que PostgreSQL esté corriendo y las credenciales en `.env` sean correctas.

### Warnings de CSS (@custom-variant, @theme, @apply)

Son normales con Tailwind CSS v4. No afectan la funcionalidad.

## 📞 Contacto

**Plataforma Oficial de la Copa UNC**
Universidad Nacional de Concepción

---

**¡Desarrollado con ❤️ para la comunidad UNC!**
