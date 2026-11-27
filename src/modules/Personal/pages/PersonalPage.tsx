import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Phone,
  CreditCard,
  Clock,
  DollarSign,
  Calculator,
  Edit2,
  Trash2,
  Filter,
} from 'lucide-react';
import { usePersonal } from '../hooks/usePersonal';
import { Personal, ModalidadVinculacion, ModalidadPago } from '../types/personal.types';
import { PersonalModal } from '../components/PersonalModal';
import { TurnosModal } from '../components/TurnosModal';
import { AnticiposModal } from '../components/AnticiposModal';
import { LiquidarModal } from '../components/LiquidarModal';
import { Button, Loading, ErrorState, EmptyState } from '@/components';
import Swal from 'sweetalert2';

export const PersonalPage: React.FC = () => {
  const {
    personal,
    cargando,
    error,
    filtroVinculacion,
    setFiltroVinculacion,
    filtroPago,
    setFiltroPago,
    search,
    setSearch,
    recargar,
    crearPersonal,
    actualizarPersonal,
    eliminarPersonal,
  } = usePersonal();

  // Modales
  const [modalPersonalOpen, setModalPersonalOpen] = useState(false);
  const [colaboradorEditando, setColaboradorEditando] = useState<Personal | null>(null);

  const [modalTurnosOpen, setModalTurnosOpen] = useState(false);
  const [modalAnticiposOpen, setModalAnticiposOpen] = useState(false);
  const [modalLiquidarOpen, setModalLiquidarOpen] = useState(false);
  const [colaboradorSeleccionado, setColaboradorSeleccionado] = useState<Personal | null>(null);

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleEliminar = (colaborador: Personal) => {
    Swal.fire({
      title: '¿Desactivar colaborador?',
      text: `¿Deseas dar de baja a ${colaborador.nombre_completo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await eliminarPersonal(colaborador.id);
          Swal.fire('Procesado', 'Colaborador actualizado correctamente', 'success');
        } catch {
          Swal.fire('Error', 'No se pudo procesar la solicitud', 'error');
        }
      }
    });
  };

  const vinculacionBadge: Record<ModalidadVinculacion, { label: string; color: string }> = {
    NOMINA: {
      label: 'Nómina Formal',
      color: 'bg-emerald-50 text-emerald-800 border border-emerald-200/60',
    },
    OPS: {
      label: 'OPS / Honorarios',
      color: 'bg-blue-50 text-blue-800 border border-blue-200/60',
    },
    INFORMAL: {
      label: 'Por Días / Turno',
      color: 'bg-amber-50 text-amber-800 border border-amber-200/60',
    },
  };

  if (cargando && personal.length === 0) {
    return <Loading mensaje="Cargando colaboradores y nómina del hotel..." />;
  }

  if (error && personal.length === 0) {
    return <ErrorState mensaje={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-red-50 text-red-700 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">
              Personal & Contratistas del Hotel
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gestión de empleados, turnos diarios de aseo/camareras, anticipos y liquidaciones
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          icono={<Plus className="w-4 h-4" />}
          onClick={() => {
            setColaboradorEditando(null);
            setModalPersonalOpen(true);
          }}
        >
          Nuevo Colaborador
        </Button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 shadow-soft-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <select
              value={filtroVinculacion}
              onChange={e => setFiltroVinculacion(e.target.value as ModalidadVinculacion | 'todos')}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
            >
              <option value="todos">Toda Vinculación</option>
              <option value="NOMINA">Nómina Formal</option>
              <option value="OPS">OPS / Honorarios</option>
              <option value="INFORMAL">Por Días / Turno</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <select
              value={filtroPago}
              onChange={e => setFiltroPago(e.target.value as ModalidadPago | 'todos')}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
            >
              <option value="todos">Todo Esquema de Pago</option>
              <option value="DIARIO">Pago Diario (por Turno)</option>
              <option value="QUINCENAL">Pago Quincenal</option>
              <option value="MENSUAL">Pago Mensual</option>
            </select>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, cargo o cédula..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
          />
        </div>
      </div>

      {/* Listado de Personal */}
      {personal.length === 0 ? (
        <EmptyState
          titulo="No hay colaboradores registrados"
          descripcion="No se encontraron colaboradores con los filtros seleccionados o aún no hay personal dado de alta."
          icono={<Users className="w-7 h-7 text-slate-400" />}
          textoAccion="Nuevo Colaborador"
          onAccion={() => {
            setColaboradorEditando(null);
            setModalPersonalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {personal.map(p => {
            const badge = vinculacionBadge[p.modalidad_vinculacion] || {
              label: p.modalidad_vinculacion,
              color: 'bg-slate-100 text-slate-700 border border-slate-200',
            };

            return (
              <div
                key={p.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-soft-xs flex flex-col justify-between hover:shadow-soft transition-all duration-200"
              >
                <div>
                  {/* Header Tarjeta */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-slate-900 text-base">
                        {p.nombre_completo}
                      </h4>
                      <p className="text-xs text-red-700 font-semibold mt-0.5">
                        {p.cargo}
                      </p>
                      <span className="text-[11px] font-mono text-slate-400">
                        {p.tipo_documento}: {p.numero_documento}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full shrink-0 ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Datos de Pago y Contacto */}
                  <div className="mt-4 p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Modalidad de pago:</span>
                      <span className="font-semibold text-slate-800">{p.modalidad_pago}</span>
                    </div>
                    {p.modalidad_pago === 'DIARIO' ? (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Tarifa por turno:</span>
                        <span className="font-bold font-mono text-slate-900">
                          {formatoMoneda(p.tarifa_diaria)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Sueldo Base:</span>
                        <span className="font-bold font-mono text-slate-900">
                          {formatoMoneda(p.sueldo_base)}
                        </span>
                      </div>
                    )}
                    {p.banco && (
                      <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                        <span className="text-slate-400 flex items-center gap-1">
                          <CreditCard className="w-3 h-3 text-slate-400" /> {p.banco}:
                        </span>
                        <span className="font-mono text-[11px] text-slate-800">{p.numero_cuenta}</span>
                      </div>
                    )}
                    {p.telefono && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" /> Contacto:
                        </span>
                        <span className="text-slate-800">{p.telefono}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Botonera Operativa */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setColaboradorSeleccionado(p);
                        setModalTurnosOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/60 text-xs font-semibold rounded-xl flex items-center gap-1 transition shadow-soft-xs"
                      title="Registrar / Ver Turnos"
                    >
                      <Clock className="w-3.5 h-3.5" /> Turnos
                    </button>

                    <button
                      onClick={() => {
                        setColaboradorSeleccionado(p);
                        setModalAnticiposOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/60 text-xs font-semibold rounded-xl flex items-center gap-1 transition shadow-soft-xs"
                      title="Desembolsar / Ver Anticipos"
                    >
                      <DollarSign className="w-3.5 h-3.5" /> Anticipos
                    </button>

                    <button
                      onClick={() => {
                        setColaboradorSeleccionado(p);
                        setModalLiquidarOpen(true);
                      }}
                      className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/60 text-xs font-semibold rounded-xl flex items-center gap-1 transition shadow-soft-xs"
                      title="Liquidar Pago Período"
                    >
                      <Calculator className="w-3.5 h-3.5" /> Liquidar
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setColaboradorEditando(p);
                        setModalPersonalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition"
                      title="Editar Datos"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleEliminar(p)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                      title="Desactivar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      <PersonalModal
        isOpen={modalPersonalOpen}
        onClose={() => setModalPersonalOpen(false)}
        colaborador={colaboradorEditando}
        onSuccess={recargar}
        onSubmit={async data => {
          if (colaboradorEditando) {
            await actualizarPersonal(colaboradorEditando.id, data);
          } else {
            await crearPersonal(data);
          }
        }}
      />

      <TurnosModal
        isOpen={modalTurnosOpen}
        onClose={() => setModalTurnosOpen(false)}
        colaborador={colaboradorSeleccionado}
      />

      <AnticiposModal
        isOpen={modalAnticiposOpen}
        onClose={() => setModalAnticiposOpen(false)}
        colaborador={colaboradorSeleccionado}
      />

      <LiquidarModal
        isOpen={modalLiquidarOpen}
        onClose={() => setModalLiquidarOpen(false)}
        colaborador={colaboradorSeleccionado}
        onSuccess={recargar}
      />
    </div>
  );
};
