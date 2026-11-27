import React, { useState } from 'react';
import { GastoRecurrente, Proveedor, CategoriaGasto } from '../types/gastos.types';
import { Plus, RefreshCw, Calendar, Trash2, DollarSign } from 'lucide-react';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface RecurrentesTabProps {
  recurrentes: GastoRecurrente[];
  proveedores: Proveedor[];
  loading: boolean;
  mesActual: number;
  anioActual: number;
  onCrearRecurrente: (data: Partial<GastoRecurrente>) => Promise<unknown>;
  onEliminarRecurrente: (id: number) => Promise<unknown>;
  onGenerarMes: (mes: number, anio: number) => Promise<{ generados: number; existentes: number }>;
}

export const RecurrentesTab: React.FC<RecurrentesTabProps> = ({
  recurrentes,
  proveedores,
  loading,
  mesActual,
  anioActual,
  onCrearRecurrente,
  onEliminarRecurrente,
  onGenerarMes,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [concepto, setConcepto] = useState('');
  const [categoria, setCategoria] = useState<CategoriaGasto>('SERVICIOS_PUBLICOS');
  const [proveedorId, setProveedorId] = useState('');
  const [montoEstimado, setMontoEstimado] = useState('');
  const [diaPagoSugerido, setDiaPagoSugerido] = useState(5);
  const [generando, setGenerando] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleGenerarGastos = async () => {
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];

    Swal.fire({
      title: '¿Generar gastos del mes?',
      text: `Se causarán en estado PENDIENTE las plantillas activas para ${meses[mesActual - 1]} ${anioActual}. Los que ya existan no se duplicarán.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Sí, generar gastos',
      cancelButtonText: 'Cancelar',
    }).then(async res => {
      if (res.isConfirmed) {
        setGenerando(true);
        try {
          const resultado = await onGenerarMes(mesActual, anioActual);
          Swal.fire({
            icon: 'success',
            title: 'Proceso completado',
            text: `Se generaron ${resultado.generados} nuevos gastos (${resultado.existentes} ya existían para este mes).`,
          });
        } catch {
          Swal.fire('Error', 'No se pudieron generar los gastos recurrentes', 'error');
        } finally {
          setGenerando(false);
        }
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const monto = parseFloat(montoEstimado);
    if (!concepto.trim() || isNaN(monto) || monto <= 0) {
      Swal.fire('Campos inválidos', 'Revisa el concepto y monto estimado', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await onCrearRecurrente({
        concepto: concepto.trim(),
        categoria,
        proveedor_id: proveedorId ? parseInt(proveedorId) : null,
        monto_estimado: monto,
        dia_pago_sugerido: diaPagoSugerido,
        observaciones: null,
        activo: true,
      });
      Swal.fire('Creado', 'Plantilla recurrente registrada', 'success');
      setModalOpen(false);
      setConcepto('');
      setMontoEstimado('');
    } catch {
      Swal.fire('Error', 'No se pudo crear la plantilla', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEliminar = (r: GastoRecurrente) => {
    Swal.fire({
      title: '¿Eliminar plantilla?',
      text: `¿Deseas eliminar la plantilla de "${r.concepto}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Eliminar',
    }).then(async res => {
      if (res.isConfirmed) {
        await onEliminarRecurrente(r.id);
        Swal.fire('Eliminado', 'Plantilla eliminada', 'success');
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Barra de Acciones */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/70 shadow-soft">
        <div>
          <h4 className="font-display font-bold text-slate-900 text-base">
            Plantillas de Gastos Fijos y Periódicos
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Define servicios, arriendos o suscripciones que se causan todos los meses
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={handleGenerarGastos}
            disabled={generando || recurrentes.length === 0}
            icono={<RefreshCw className={`w-3.5 h-3.5 ${generando ? 'animate-spin' : ''}`} />}
          >
            Generar Gastos del Mes
          </Button>

          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
            icono={<Plus className="w-3.5 h-3.5" />}
          >
            Nueva Plantilla
          </Button>
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="p-8 text-center text-slate-500">Cargando plantillas recurrentes...</div>
      ) : recurrentes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/70 shadow-soft">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <p className="text-slate-600 font-semibold font-display">No hay plantillas de gastos recurrentes creadas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recurrentes.map(r => (
            <div
              key={r.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <h4 className="font-display font-bold text-slate-900 text-sm line-clamp-1">
                    {r.concepto}
                  </h4>
                  <button
                    onClick={() => handleEliminar(r)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Eliminar plantilla"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">Categoría:</span> {r.categoria}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">Proveedor:</span>{' '}
                    {r.proveedor ? r.proveedor.razon_social : '(Ninguno)'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">Día límite sugerido:</span> Día {r.dia_pago_sugerido} de cada mes
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">Monto estimado:</span>
                <span className="text-base font-display font-bold text-red-700">
                  {formatoMoneda(r.monto_estimado)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Nueva Plantilla */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nueva Plantilla de Gasto Fijo"
        subtitle="Configuración para generar gastos periódicos automáticamente"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Concepto *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Internet Fibra Óptica, Contador Honorarios"
                  value={concepto}
                  onChange={e => setConcepto(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Categoría *</label>
                <select
                  value={categoria}
                  onChange={e => setCategoria(e.target.value as CategoriaGasto)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none"
                >
                  <option value="SERVICIOS_PUBLICOS">Servicios Públicos</option>
                  <option value="NOMINA_PERSONAL">Nómina / Personal</option>
                  <option value="PROVEEDORES_SUMINISTROS">Proveedores / Suministros</option>
                  <option value="MANTENIMIENTO">Mantenimiento</option>
                  <option value="IMPUESTOS_TASAS">Impuestos / Tasas</option>
                  <option value="GASTOS_OPERATIVOS">Operativos Varios</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Proveedor (Opcional)</label>
                <select
                  value={proveedorId}
                  onChange={e => setProveedorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none"
                >
                  <option value="">(Sin proveedor específico)</option>
                  {proveedores.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.razon_social}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-red-700" /> Monto Estimado ($)
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    placeholder="0"
                    value={montoEstimado}
                    onChange={e => setMontoEstimado(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm font-bold focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Día de Pago (1-31)</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={diaPagoSugerido}
                    onChange={e => setDiaPagoSugerido(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm font-semibold focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" cargando={submitting}>
                  Crear Plantilla
                </Button>
              </div>
            </form>
      </Modal>
    </div>
  );
};
