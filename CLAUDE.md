# Frontend Hotel Cúcuta (React · Vite · TypeScript · Redux Toolkit · Tailwind)

Las reglas obligatorias están en `rules/`. Este archivo solo las resume y añade lo práctico.

@rules/AGENTS.md

Lee también, según lo que vayas a tocar (las rutas que aparecen dentro de AGENTS.md y README.md apuntan a `frontend/`, que no existe; usa estas):

- `rules/arquitectura.md` — flujo Page → Hook → Service → API, auth, layouts, rutas protegidas, independencia entre módulos.
- `rules/estructura-y-modulos.md` — estructura de `src/` y de cada módulo.
- `rules/estado-y-servicios.md` — useState vs Redux, cliente Axios central, `RespuestaApi<T>`, estados Loading/Empty/Error.
- `rules/convenciones.md` — nombres, TypeScript estricto, Tailwind, alias `@`.
- `rules/estandares-tecnicos.md` — variables de entorno, seguridad, Definition of Done.
- `contextoImplementacion/leeme.md` — pasos pendientes de desarrollo (no son reglas).

## Comandos

```bash
npm run dev      # servidor en http://localhost:3000
npm run build    # tsc -b + vite build: es la verificación obligatoria antes de entregar
npx tsc -b       # solo chequeo de tipos
```

ESLint está instalado pero **no tiene `eslint.config.*`**, así que hoy no se puede correr. No digas que pasó lint.

## Cómo está armado

- Módulos en `src/modules/<Modulo>/{components,hooks,pages,services,types}`.
- Cliente HTTP único: `src/services/api.ts` (interceptor Bearer y 401).
- Tipos de respuesta: `src/types/api.ts`.
- Rutas: `src/routes/AppRoutes.tsx` (protegidas con `ProtectedRoute rolesPermitidos={[...]}`); menú lateral en `src/layouts/MainLayout.tsx`.
- Alertas y confirmaciones: `src/utils/alertaService.ts` (SweetAlert2). Úsalo en lugar de `alert()` / `confirm()`.
- Módulos de referencia bien hechos: **Inventarios**, **Usuarios**, **Pisos**.

## Reglas prácticas además de las de rules/

- Errores en `catch`: `catch (err: unknown)` y extrae el mensaje con una guarda de tipo, nunca `err: any`.
- Lo que dos módulos necesitan compartir va a `src/components/`, `src/types/` o `src/services/`; no lo importes desde dentro de otro módulo.
- Cuando consumas un endpoint nuevo, verifica la forma real del JSON en el backend (`backend/app/Modules/<Modulo>/`) antes de escribir el tipo.

## Deuda conocida (no la empeores; no la arregles sin que te lo pidan)

- Hay unos 97 usos de `any`, sobre todo en `catch`.
- `Habitaciones/components/LimpiezaWorkspace.tsx` y tres componentes de `Reportes/components/` llaman a `api` directamente.
- Imports cruzados entre Estadias, Facturacion, Habitaciones y Reservas.
- Parqueadero y ServiciosPublicos no tienen `hooks/`: la página llama al servicio.
- Hay 7 `style={{}}` en Onboarding y ServiciosPublicos.
- El bundle pesa ~1,15 MB porque las rutas no usan `lazy()`.

Si tocas un archivo de esta lista para otra tarea, el código nuevo que escribas sí debe cumplir las reglas.
