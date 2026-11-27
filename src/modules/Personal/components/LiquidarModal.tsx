import React, { useState, useEffect, useCallback } from 'react';
import { Calculator } from 'lucide-react';
import { Personal, PrevisualizacionLiquidacion } from '../types/personal.types';
import { personalService } from '../services/personalService';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface LiquidarModalProps {
  isOpen: boolean;
  onClose: () => void;
  colaborador: Personal | null;
  onSuccess: () => void;
}

export const LiquidarModal: React.FC<LiquidarModalProps> = ({
  isOpen,
  onClose,
  colaborador,
  onSuccess,
}) => {
  const hoy = new Date();
  const periodoMes = hoy.getMonth() + 1;
  const periodoAnio = hoy.getFullYear();
  const [fechaInicioCorte, setFechaInicioCorte] = useState('');
  const [fechaFinCorte, setFechaFinCorte] = useState('');
  const [otrasDeducciones, setOtrasDeducciones] = useState('0');
  const [fechaLiquidacion, setFechaLiquidacion] = useState(hoy.toISOString().split('T')[0]);
  const [observaciones, setObservaciones] = useState('');

  const [preview, setPreview] = useState<PrevisualizacionLiquidacion | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  function sprintf(format: string, ...args: (string | number)[]): string {
    let i = 0;
    return format.replace(/%0?(\d+)?([sdf])/g, (_, width, type) => {
      let val = String(args[i++]);
      if (width && type === 'd') {
        while (val.length < parseInt(width)) val = '0' + val;
      }
      return val;
    });
  }

  // Calcular fechas de corte por defecto al cambiar mes/año
  useEffect(() => {
    const primerDia = sprintf('%04d-%02d-01', periodoAnio, periodoMes);
    const ultimoDia = new Date(periodoAnio, periodoMes, 0).toISOString().split('T')[0];
    setFechaInicioCorte(primerDia);
    setFechaFinCorte(ultimoDia);
  }, [periodoMes, periodoAnio]);

  const cargarPreview = useCallback(async () => {
    if (!colaborador || !fechaInicioCorte || !fechaFinCorte) return;
    setLoadingPreview(true);
    try {
      const res = await personalService.previsualizarLiquidacion(colaborador.id, {
        periodo_mes: periodoMes,
        periodo_anio: periodoAnio,
        fecha_inicio_corte: fechaInicioCorte,
        fecha_fin_corte: fechaFinCorte,
        otras_deducciones: parseFloat(otrasDeducciones) || 0,
      });
      if (res.success) {
        setPreview(res.data);
      }
    } catch {
      // Silenciar o manejar error leve
    } finally {
      setLoadingPreview(false);
    }
  }, [colaborador, periodoMes, periodoAnio, fechaInicioCorte, fechaFinCorte, otrasDeducciones]);

  useEffect(() => {
    if (isOpen && colaborador && fechaInicioCorte && fechaFinCorte) {
      cargarPreview();
    }
  }, [isOpen, colaborador, fechaInicioCorte, fechaFinCorte, otrasDeducciones, cargarPreview]);

  if (!isOpen || !colaborador) return null;

  const handleConfirmarLiquidacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview) return;

    Swal.fire({
      title: '¿Confirmar Liquidación de Pago?',
      text: `Se liquidará un valor neto de ${formatoMoneda(preview.total_neto_pagar)} a ${colaborador.nombre_completo}. Esto creará el gasto contable en nómina y cruzará los anticipos.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Sí, generar liquidación',
      cancelButtonText: 'Cancelar',
    }).then(async res => {
      if (res.isConfirmed) {
        setSubmitting(true);
        try {
          await personalService.crearLiquidacion(colaborador.id, {
            periodo_mes: periodoMes,
            periodo_anio: periodoAnio,
            fecha_inicio_corte: fechaInicioCorte,
            fecha_fin_corte: fechaFinCorte,
            total_devengado: preview.total_devengado,
            total_anticipos: preview.total_anticipos,
            otras_deducciones: preview.otras_deducciones,
            total_neto_pagar: preview.total_neto_pagar,
            fecha_liquidacion: fechaLiquidacion,
            observaciones: observaciones.trim() || undefined,
          });

          Swal.fire({
            icon: 'success',
            title: 'Liquidación Generada',
            text: 'Se generó la liquidación y la cuenta por pagar en el módulo de Gastos.',
          });
          onSuccess();
          onClose();
        } catch {
          Swal.fire('Error', 'No se pudo generar la liquidación', 'error');
        } finally {
          setSubmitting(false);
        }
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Liquidar Pago: ${colaborador.nombre_completo}`}
      subtitle={`${colaborador.cargo} • Modalidad ${colaborador.modalidad_pago} (${colaborador.modalidad_vinculacion})`}
      icon={<Calculator className="w-5 h-5" />}
      maxWidth="xl"
    >
      <form onSubmit={handleConfirmarLiquidacion} className="space-y-4">
        {/* Período y Rango de Fechas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Fecha Inicio Corte
              </label>
              <input
                type="date"
                required
                value={fechaInicioCorte}
                onChange={e => setFechaInicioCorte(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Fecha Fin Corte
              </label>
              <input
                type="date"
                required
                value={fechaFinCorte}
                onChange={e => setFechaFinCorte(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
              />
            </div>
          </div>

          {/* Deducciones Adicionales */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Otras Deducciones ($)
              </label>
              <input
                type="number"
                step="any"
                value={otrasDeducciones}
                onChange={e => setOtrasDeducciones(e.target.value)}
                placeholder="0"
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Fecha Liquidación
              </label>
              <input
                type="date"
                required
                value={fechaLiquidacion}
                onChange={e => setFechaLiquidacion(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
              />
            </div>
          </div>

          {/* Desglose de Cálculo */}
          {loadingPreview ? (
            <div className="p-6 text-center text-xs text-slate-400">Calculando previsualización...</div>
          ) : preview ? (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Desglose Liquidación
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Total Devengado
                    {colaborador.modalidad_pago === 'DIARIO' && ` (${preview.turnos_pendientes?.length || 0} turnos)`}:
                  </span>
                  <span className="font-bold font-mono text-slate-900">
                    {formatoMoneda(preview.total_devengado)}
                  </span>
                </div>

                <div className="flex justify-between text-amber-700">
                  <span>
                    (-) Anticipos a Descontar ({preview.anticipos_pendientes?.length || 0} vigentes):
                  </span>
                  <span className="font-bold font-mono">
                    -{formatoMoneda(preview.total_anticipos)}
                  </span>
                </div>

                {preview.otras_deducciones > 0 && (
                  <div className="flex justify-between text-rose-600">
                    <span>(-) Otras Deducciones:</span>
                    <span className="font-bold font-mono">-{formatoMoneda(preview.otras_deducciones)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-bold">
                  <span className="text-slate-800">Total Neto a Pagar:</span>
                  <span className="text-lg font-mono text-emerald-700">
                    {formatoMoneda(preview.total_neto_pagar)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}

          {/* Observaciones */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Observaciones del Pago
            </label>
            <input
              type="text"
              placeholder="Detalles sobre turnos o acuerdos..."
              value={observaciones}
              onChange={e => setObservaciones(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting || !preview}
              cargando={submitting}
              icono={<Calculator className="w-4 h-4" />}
            >
              Generar Liquidación
            </Button>
          </div>
        </form>
    </Modal>
  );
};
