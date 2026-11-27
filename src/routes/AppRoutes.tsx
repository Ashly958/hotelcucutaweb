import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '@/modules/Login/pages/LoginPage';
import { HabitacionesPage } from '@/modules/Habitaciones/pages/HabitacionesPage';
import { EstadiasPage } from '@/modules/Estadias/pages/EstadiasPage';
import { FacturacionPage } from '@/modules/Facturacion/pages/FacturacionPage';
import { InventariosPage } from '@/modules/Inventarios/pages/InventariosPage';
import { PisosPage } from '@/modules/Pisos/pages/PisosPage';
import { UsuariosPage } from '@/modules/Usuarios/pages/UsuariosPage';
import { InformacionHotelPage } from '@/modules/InformacionHotel/pages/InformacionHotelPage';
import { OnboardingPage } from '@/modules/Onboarding/pages/OnboardingPage';
import { ReportesPage } from '@/modules/Reportes/pages/ReportesPage';
import { ServiciosPublicosPage } from '@/modules/ServiciosPublicos/pages/ServiciosPublicosPage';
import { ReservasPage } from '@/modules/Reservas/pages/ReservasPage';
import { ParqueaderoPage } from '@/modules/Parqueadero/pages/ParqueaderoPage';
import { GastosPage } from '@/modules/Gastos/pages/GastosPage';
import { PersonalPage } from '@/modules/Personal/pages/PersonalPage';
import { ProtectedRoute } from './ProtectedRoute';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';

export function AppRoutes() {
  return (
    <Routes>
      {/* Ruta Pública: Login */}
      <Route
        path="/login"
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />

      {/* Ruta Pública / Directa: Guía de Onboarding para Huéspedes */}
      <Route path="/onboarding" element={<OnboardingPage />} />

      {/* Rutas Protegidas en MainLayout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout>
              <HabitacionesPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/habitaciones"
        element={
          <ProtectedRoute>
            <MainLayout>
              <HabitacionesPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/reservas"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <ReservasPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/estadias"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <EstadiasPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/facturacion"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <FacturacionPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventarios"
        element={
          <ProtectedRoute>
            <MainLayout>
              <InventariosPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/pisos"
        element={
          <ProtectedRoute>
            <MainLayout>
              <PisosPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/usuarios"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN']}>
            <MainLayout>
              <UsuariosPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/informacion-hotel"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <InformacionHotelPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />


      <Route
        path="/reportes"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <ReportesPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/servicios-publicos"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <ServiciosPublicosPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/parqueadero"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <ParqueaderoPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/gastos"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <GastosPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/personal"
        element={
          <ProtectedRoute rolesPermitidos={['ADMIN', 'RECEPCION']}>
            <MainLayout>
              <PersonalPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Redirección raíz a /onboarding */}
      <Route path="/" element={<Navigate to="/onboarding" replace />} />
      <Route path="*" element={<Navigate to="/onboarding" replace />} />
    </Routes>
  );
}

