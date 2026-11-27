import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { Personal, AnticipoPersonal } from '../types/personal.types';
import { personalService } from '../services/personalService';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface AnticiposModalProps {
  isOpen: boolean;
  onClose: () => void;
  colaborador: Personal | null;
}

export const AnticiposModal: React.FC<AnticiposModalProps> = ({
  isOpen,
  onClose,
  colaborador,
}) => {
  const [anticipos, setAnticipos] = useState<AnticipoPersonal[]>([]);
  const [totalPendiente, setTotalPendiente] = useState(0);
  const [loading, setLoading] = useState(true);

  // Form State
  const [monto, setMonto] = useState('');
  const [fechaAnticipo, setFechaAnticipo] = useState(new Date().toISOString().split('T')[0]);
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [motivo, setMotivo] = useState('Anticipo de sueldo');
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const cargarAnticipos = useCallback(async () => {
    if (!colaborador) return;
    setLoading(true);
    try {
      const res = await personalService.getAnticipos(colaborador.id);
      if (res.success) {
        setAnticipos(res.data.anticipos);
        setTotalPendiente(res.data.total_pendientes);
      }
    } catch {
      Swal.fire('Error', 'No se pudieron cargar los anticipos', 'error');
    } finally {
      setLoading(false);
    }
  }, [colaborador]);

  useEffect(() => {
    if (isOpen && colaborador) {
      cargarAnticipos();
    }
  }, [isOpen, colaborador, cargarAnticipos]);

  if (!isOpen || !colaborador) return null;

  const handleRegistrarAnticipo = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(monto);
    if (isNaN(val) || val <= 0) {
      Swal.fire('Monto inválido', 'El monto debe ser mayor a 0', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('monto', String(val));
    formData.append('fecha_anticipo', fechaAnticipo);
    formData.append('metodo_pago', metodoPago);
    formData.append('motivo', motivo.trim() || 'Anticipo quincena');
    if (archivoSoporte) formData.append('soporte', archivoSoporte);

    setSubmitting(true);
    try {
      await personalService.registrarAnticipo(colaborador.id, formData);
      Swal.fire({
        icon: 'success',
        title: 'Anticipo Desembolsado',
        text: 'Se registró el anticipo y se contabilizó en los egresos del hotel.',
        timer: 2000,
        showConfirmButton: false,
      });
      setMonto('');
      setArchivoSoporte(null);
      cargarAnticipos();
    } catch {
      Swal.fire('Error', 'No se pudo registrar el anticipo', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Anticipos y Préstamos: ${colaborador.nombre_completo}`}
      subtitle="Desembolsos que serán descontados automáticamente en su próxima liquidación"
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Resumen */}
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/60 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              Total Anticipos Pendientes por Descontar
            </span>
            <p className="text-xl font-bold font-mono text-amber-700 mt-0.5">
              {formatoMoneda(totalPendiente)}
            </p>
          </div>
          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
            {anticipos.filter(a => a.estado === 'PENDIENTE').length} anticipos vigentes
          </span>
        </div>

        {/* Formulario */}
        <form onSubmit={handleRegistrarAnticipo} className="p-6 border-b border-slate-100 space-y-3 bg-slate-50/50">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-amber-600" /> Desembolsar Nuevo Anticipo
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Monto ($) *
              </label>
              <input
                type="number"
                step="any"
                required
                placeholder="Ej: 100000"
                value={monto}
                onChange={e => setMonto(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs font-bold font-mono text-slate-900 outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Fecha Entrega *
              </label>
              <input
                type="date"
                required
                value={fechaAnticipo}
                onChange={e => setFechaAnticipo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Medio de Pago *
              </label>
              <select
                value={metodoPago}
                onChange={e => setMetodoPago(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
              >
                <option value="EFECTIVO">Efectivo Caja</option>
                <option value="NEQUI">Nequi</option>
                <option value="BANCOLOMBIA">Bancolombia</option>
                <option value="DAVIPLATA">Daviplata</option>
                <option value="OTRO">Otro</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Motivo
              </label>
              <input
                type="text"
                placeholder="Ej: Adelanto para pasajes, Emergencia familiar"
                value={motivo}
                onChange={e => setMotivo(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Voucher / Soporte
              </label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={e => {
                  if (e.target.files && e.target.files[0]) {
                    setArchivoSoporte(e.target.files[0]);
                  }
                }}
                className="w-full text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:bg-slate-100 hover:file:bg-slate-200 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              cargando={submitting}
              icono={<Plus className="w-3.5 h-3.5" />}
            >
              Registrar Anticipo
            </Button>
          </div>
        </form>

        {/* Historial */}
        <div className="p-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" /> Historial de Anticipos
          </h4>
          {loading ? (
            <p className="text-center py-6 text-xs text-slate-400">Cargando anticipos...</p>
          ) : anticipos.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-400">No hay anticipos registrados.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {anticipos.map(a => (
                <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 mr-2">
                      {a.fecha_anticipo}
                    </span>
                    <span className="text-slate-500">
                      {a.motivo} • ({a.metodo_pago})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold font-mono text-amber-700">
                      {formatoMoneda(a.monto)}
                    </span>
                    {a.estado === 'PENDIENTE' ? (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/60 rounded-md text-[10px] font-semibold">
                        Por Descontar
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-md text-[10px] font-semibold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Descontado
                      </span>
                    )}
                    {a.soporte_url && (
                      <a
                        href={a.soporte_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-red-700 hover:underline flex items-center gap-0.5 font-medium"
                      >
                        <FileText className="w-3 h-3" /> Soporte
                      </a>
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
