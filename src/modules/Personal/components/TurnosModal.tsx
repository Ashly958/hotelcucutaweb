import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Calendar, Trash2, CheckCircle2 } from 'lucide-react';
import { Personal, TurnoPersonal } from '../types/personal.types';
import { personalService } from '../services/personalService';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface TurnosModalProps {
  isOpen: boolean;
  onClose: () => void;
  colaborador: Personal | null;
}

export const TurnosModal: React.FC<TurnosModalProps> = ({
  isOpen,
  onClose,
  colaborador,
}) => {
  const [turnos, setTurnos] = useState<TurnoPersonal[]>([]);
  const [totalPendiente, setTotalPendiente] = useState(0);
  const [loading, setLoading] = useState(true);

  // Form State
  const [fechaTurno, setFechaTurno] = useState(new Date().toISOString().split('T')[0]);
  const [horasTrabajadas, setHorasTrabajadas] = useState('8');
  const [valorTurno, setValorTurno] = useState('');
  const [concepto, setConcepto] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const cargarTurnos = useCallback(async () => {
    if (!colaborador) return;
    setLoading(true);
    try {
      const res = await personalService.getTurnos(colaborador.id);
      if (res.success) {
        setTurnos(res.data.turnos);
        setTotalPendiente(res.data.total_pendientes_valor);
      }
    } catch {
      Swal.fire('Error', 'No se pudieron cargar los turnos', 'error');
    } finally {
      setLoading(false);
    }
  }, [colaborador]);

  useEffect(() => {
    if (isOpen && colaborador) {
      setValorTurno(colaborador.tarifa_diaria ? String(colaborador.tarifa_diaria) : '50000');
      setConcepto(`Turno de ${colaborador.cargo}`);
      cargarTurnos();
    }
  }, [isOpen, colaborador, cargarTurnos]);

  if (!isOpen || !colaborador) return null;

  const handleRegistrarTurno = async (e: React.FormEvent) => {
    e.preventDefault();
    const valor = parseFloat(valorTurno);
    if (isNaN(valor) || valor <= 0) {
      Swal.fire('Valor inválido', 'El valor del turno debe ser mayor a 0', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await personalService.registrarTurno(colaborador.id, {
        fecha_turno: fechaTurno,
        horas_trabajadas: parseFloat(horasTrabajadas) || 8,
        valor_turno: valor,
        concepto: concepto.trim() || undefined,
      });
      Swal.fire({
        icon: 'success',
        title: 'Turno Registrado',
        timer: 1500,
        showConfirmButton: false,
      });
      cargarTurnos();
    } catch {
      Swal.fire('Error', 'No se pudo registrar el turno', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEliminarTurno = (id: number) => {
    Swal.fire({
      title: '¿Eliminar turno?',
      text: 'Esta acción removerá el turno pendiente',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await personalService.eliminarTurno(id);
          cargarTurnos();
        } catch {
          Swal.fire('Error', 'No se pudo eliminar el turno', 'error');
        }
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Turnos de Trabajo: ${colaborador.nombre_completo}`}
      subtitle={`${colaborador.cargo} • Modalidad ${colaborador.modalidad_pago}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Resumen */}
        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/80 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Turnos Pendientes por Liquidar
            </span>
            <p className="text-xl font-bold font-mono text-emerald-700 mt-0.5">
              {formatoMoneda(totalPendiente)}
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
            {turnos.filter(t => t.estado === 'PENDIENTE').length} turnos acumulados
          </span>
        </div>

        {/* Formulario Registrar Turno */}
        <form onSubmit={handleRegistrarTurno} className="p-6 border-b border-slate-100 space-y-3 bg-slate-50/50">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-red-700" /> Registrar Turno Diario Realizado
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Fecha Turno
              </label>
              <input
                type="date"
                required
                value={fechaTurno}
                onChange={e => setFechaTurno(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Horas
              </label>
              <input
                type="number"
                step="0.5"
                value={horasTrabajadas}
                onChange={e => setHorasTrabajadas(e.target.value)}
                placeholder="8"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Valor Turno ($)
              </label>
              <input
                type="number"
                step="any"
                required
                value={valorTurno}
                onChange={e => setValorTurno(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold font-mono text-emerald-700 outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
            <div className="flex items-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                cargando={submitting}
                className="w-full"
                icono={<Plus className="w-3.5 h-3.5" />}
              >
                Agregar
              </Button>
            </div>
          </div>
        </form>

        {/* Listado de Turnos */}
        <div className="p-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" /> Historial de Turnos
          </h4>
          {loading ? (
            <p className="text-center py-6 text-xs text-slate-400">Cargando turnos...</p>
          ) : turnos.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-400">No hay turnos registrados aún.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {turnos.map(t => (
                <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 mr-2">
                      {t.fecha_turno}
                    </span>
                    <span className="text-slate-500">
                      {t.horas_trabajadas} hrs • {t.concepto}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold font-mono text-slate-900">
                      {formatoMoneda(t.valor_turno)}
                    </span>
                    {t.estado === 'PENDIENTE' ? (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 rounded-md text-[10px] font-semibold">
                        Pendiente
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-md text-[10px] font-semibold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Liquidado
                      </span>
                    )}
                    {t.estado === 'PENDIENTE' && (
                      <button
                        onClick={() => handleEliminarTurno(t.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition"
                        title="Eliminar turno"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
