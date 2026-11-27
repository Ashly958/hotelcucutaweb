import React, { useState } from 'react';
import { DollarSign, Calendar, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { Gasto } from '../types/gastos.types';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface RegistrarAbonoModalProps {
  isOpen: boolean;
  onClose: () => void;
  gasto: Gasto | null;
  onSuccess: () => void;
  onSubmitAbono: (gastoId: number, formData: FormData) => Promise<unknown>;
}

export const RegistrarAbonoModal: React.FC<RegistrarAbonoModalProps> = ({
  isOpen,
  onClose,
  gasto,
  onSuccess,
  onSubmitAbono,
}) => {
  const [montoAbono, setMontoAbono] = useState<string>('');
  const [fechaPago, setFechaPago] = useState(new Date().toISOString().split('T')[0]);
  const [metodoPago, setMetodoPago] = useState('TRANSFERENCIA');
  const [comprobanteReferencia, setComprobanteReferencia] = useState('');
  const [notas, setNotas] = useState('');
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !gasto) return null;

  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handlePagarTodo = () => {
    setMontoAbono(String(gasto.saldo_pendiente));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const monto = parseFloat(montoAbono);
    if (isNaN(monto) || monto <= 0) {
      Swal.fire('Monto inválido', 'El monto a abonar debe ser mayor a 0', 'warning');
      return;
    }

    if (monto > (gasto.saldo_pendiente + 0.01)) {
      Swal.fire(
        'Monto excede el saldo',
        `El valor ($${monto.toLocaleString()}) no puede ser mayor al saldo pendiente ($${gasto.saldo_pendiente.toLocaleString()})`,
        'warning'
      );
      return;
    }

    const formData = new FormData();
    formData.append('monto', String(monto));
    formData.append('fecha_pago', fechaPago);
    formData.append('metodo_pago', metodoPago);
    if (comprobanteReferencia.trim()) formData.append('comprobante_referencia', comprobanteReferencia.trim());
    if (notas.trim()) formData.append('notas', notas.trim());
    if (archivoSoporte) formData.append('soporte', archivoSoporte);

    setSubmitting(true);
    try {
      await onSubmitAbono(gasto.id, formData);
      Swal.fire({
        icon: 'success',
        title: 'Abono Registrado',
        text: `Se abonaron ${formatoMoneda(monto)} al gasto ${gasto.numero_comprobante || ''}.`,
        timer: 2000,
        showConfirmButton: false,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Error al registrar el abono';
      Swal.fire('Error', errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Abono a Gasto"
      subtitle={`${gasto.numero_comprobante ? `${gasto.numero_comprobante} - ` : ''}${gasto.concepto}`}
      maxWidth="xl"
    >
      <div className="space-y-4">
        {/* Resumen de Deuda */}
        <div className="p-6 bg-slate-50 border-b border-slate-100">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-white rounded-xl shadow-soft-xs border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Monto Total</span>
              <p className="text-sm font-display font-bold text-slate-900 mt-0.5">
                {formatoMoneda(gasto.monto_total)}
              </p>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-soft-xs border border-emerald-200/60">
              <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">Abonado</span>
              <p className="text-sm font-display font-bold text-emerald-700 mt-0.5">
                {formatoMoneda(gasto.monto_pagado)}
              </p>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-soft-xs border border-amber-200/60">
              <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">Saldo Pendiente</span>
              <p className="text-sm font-display font-bold text-amber-700 mt-0.5">
                {formatoMoneda(gasto.saldo_pendiente)}
              </p>
            </div>
          </div>
        </div>

        {/* Historial de Pagos Anteriores */}
        {gasto.pagos && gasto.pagos.length > 0 && (
          <div className="p-6 border-b border-slate-100">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Historial de Abonos Realizados
            </h4>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {gasto.pagos.map(p => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-xl border border-slate-100"
                >
                  <div>
                    <span className="font-semibold text-slate-800">
                      {formatoMoneda(p.monto)}
                    </span>
                    <span className="text-slate-400 ml-2">({p.metodo_pago})</span>
                    {p.comprobante_referencia && (
                      <span className="text-slate-400 ml-1">Ref: {p.comprobante_referencia}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">{p.fecha_pago}</span>
                    {p.soporte_url && (
                      <a
                        href={p.soporte_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-red-700 hover:underline flex items-center gap-0.5 font-medium"
                      >
                        <FileText className="w-3 h-3" /> Ver
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Formulario de Nuevo Abono */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-red-700" /> Monto a Abonar ($ COP) *
              </label>
              <button
                type="button"
                onClick={handlePagarTodo}
                className="text-xs text-red-700 font-semibold hover:underline"
              >
                Liquidar Saldo Completo ({formatoMoneda(gasto.saldo_pendiente)})
              </button>
            </div>
            <input
              type="number"
              step="any"
              required
              placeholder={String(gasto.saldo_pendiente)}
              value={montoAbono}
              onChange={e => setMontoAbono(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-base font-display font-bold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Fecha del Desembolso *
              </label>
              <input
                type="date"
                required
                value={fechaPago}
                onChange={e => setFechaPago(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Método de Pago *
              </label>
              <select
                value={metodoPago}
                onChange={e => setMetodoPago(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              >
                <option value="BANCOLOMBIA">Transferencia Bancolombia</option>
                <option value="NEQUI">Nequi</option>
                <option value="DAVIPLATA">Daviplata</option>
                <option value="EFECTIVO">Efectivo Caja Menor</option>
                <option value="TARJETA">Tarjeta de Crédito</option>
                <option value="OTRO">Otro Medio</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Referencia / Comprobante Bancario
            </label>
            <input
              type="text"
              placeholder="Ej: Aprobación N° 849201"
              value={comprobanteReferencia}
              onChange={e => setComprobanteReferencia(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none text-slate-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Upload className="w-3.5 h-3.5 text-slate-400" /> Voucher / Comprobante de Pago (Foto o PDF)
            </label>
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={e => {
                if (e.target.files && e.target.files[0]) {
                  setArchivoSoporte(e.target.files[0]);
                }
              }}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Notas del Pago
            </label>
            <input
              type="text"
              placeholder="Notas opcionales..."
              value={notas}
              onChange={e => setNotas(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none text-slate-900 focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" cargando={submitting}>
              Confirmar Abono
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
