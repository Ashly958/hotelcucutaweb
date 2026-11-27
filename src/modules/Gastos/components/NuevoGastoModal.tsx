import React, { useState } from 'react';
import { Upload, DollarSign, Calendar, Tag, Building2 } from 'lucide-react';
import { CategoriaGasto, Proveedor } from '../types/gastos.types';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface NuevoGastoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onSubmit: (formData: FormData) => Promise<unknown>;
  proveedores: Proveedor[];
  mesActual: number;
  anioActual: number;
}

export const NuevoGastoModal: React.FC<NuevoGastoModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSubmit,
  proveedores,
  mesActual,
  anioActual,
}) => {
  const [concepto, setConcepto] = useState('');
  const [categoria, setCategoria] = useState<CategoriaGasto>('GASTOS_OPERATIVOS');
  const [proveedorId, setProveedorId] = useState<string>('');
  const [numeroFactura, setNumeroFactura] = useState('');
  const [periodoMes, setPeriodoMes] = useState<number>(mesActual);
  const [periodoAnio, setPeriodoAnio] = useState<number>(anioActual);
  const [fechaEmision, setFechaEmision] = useState(new Date().toISOString().split('T')[0]);
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [montoTotal, setMontoTotal] = useState<string>('');
  const [pagoInmediato, setPagoInmediato] = useState(false);
  const [montoPagadoInicial, setMontoPagadoInicial] = useState<string>('');
  const [metodoPagoInicial, setMetodoPagoInicial] = useState('EFECTIVO');
  const [observaciones, setObservaciones] = useState('');
  const [archivoSoporte, setArchivoSoporte] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!concepto.trim()) {
      Swal.fire('Campo requerido', 'Por favor ingresa el concepto del gasto', 'warning');
      return;
    }

    const total = parseFloat(montoTotal);
    if (isNaN(total) || total <= 0) {
      Swal.fire('Monto inválido', 'El monto total debe ser mayor a 0', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('concepto', concepto.trim());
    formData.append('categoria', categoria);
    if (proveedorId) formData.append('proveedor_id', proveedorId);
    if (numeroFactura.trim()) formData.append('numero_factura', numeroFactura.trim());
    formData.append('periodo_mes', String(periodoMes));
    formData.append('periodo_anio', String(periodoAnio));
    formData.append('fecha_emision', fechaEmision);
    if (fechaVencimiento) formData.append('fecha_vencimiento', fechaVencimiento);
    formData.append('monto_total', String(total));

    if (pagoInmediato) {
      const inicial = parseFloat(montoPagadoInicial) || total;
      formData.append('monto_pagado_inicial', String(inicial));
      formData.append('metodo_pago_inicial', metodoPagoInicial);
      formData.append('fecha_pago_inicial', fechaEmision);
    }

    if (observaciones.trim()) formData.append('observaciones', observaciones.trim());
    if (archivoSoporte) formData.append('soporte', archivoSoporte);

    setSubmitting(true);
    try {
      await onSubmit(formData);
      Swal.fire({
        icon: 'success',
        title: 'Gasto Registrado',
        text: 'La obligación ha sido ingresada al libro contable exitosamente.',
        timer: 2000,
        showConfirmButton: false,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'No se pudo guardar el gasto';
      Swal.fire('Error', errorMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Nuevo Gasto"
      subtitle="Ingresa los datos de la factura, servicio o egreso operativo"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Concepto */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Concepto / Descripción del Gasto *
            </label>
            <input
              type="text"
              required
              placeholder="Ej: Compra de detergente y toallas, Mantenimiento aire hab 204"
              value={concepto}
              onChange={e => setConcepto(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
            />
          </div>

          {/* Categoría y Proveedor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-red-700" /> Categoría *
              </label>
              <select
                value={categoria}
                onChange={e => setCategoria(e.target.value as CategoriaGasto)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              >
                <option value="PROVEEDORES_SUMINISTROS">Proveedores / Suministros</option>
                <option value="SERVICIOS_PUBLICOS">Servicios Públicos</option>
                <option value="NOMINA_PERSONAL">Nómina / Personal</option>
                <option value="MANTENIMIENTO">Mantenimiento & Reparaciones</option>
                <option value="IMPUESTOS_TASAS">Impuestos / Permisos / Tasas</option>
                <option value="GASTOS_OPERATIVOS">Gastos Operativos Varios</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-600" /> Proveedor Asociado
              </label>
              <select
                value={proveedorId}
                onChange={e => setProveedorId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              >
                <option value="">(Sin proveedor / Pago directo)</option>
                {proveedores.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.razon_social} ({p.nit_o_cedula})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Número Factura y Período */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                N° Factura / Referencia
              </label>
              <input
                type="text"
                placeholder="Ej: FE-94821"
                value={numeroFactura}
                onChange={e => setNumeroFactura(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Mes Contable
              </label>
              <select
                value={periodoMes}
                onChange={e => setPeriodoMes(parseInt(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              >
                {[
                  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
                ].map((m, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Año
              </label>
              <input
                type="number"
                value={periodoAnio}
                onChange={e => setPeriodoAnio(parseInt(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              />
            </div>
          </div>

          {/* Fechas de Emisión y Vencimiento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Fecha Emisión / Factura *
              </label>
              <input
                type="date"
                required
                value={fechaEmision}
                onChange={e => setFechaEmision(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> Fecha Vencimiento
              </label>
              <input
                type="date"
                value={fechaVencimiento}
                onChange={e => setFechaVencimiento(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm focus:ring-2 focus:ring-red-600 focus:bg-white outline-none text-slate-900"
              />
            </div>
          </div>

          {/* Monto Total */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-red-700" /> Monto Total ($ COP) *
            </label>
            <input
              type="number"
              step="any"
              required
              placeholder="0"
              value={montoTotal}
              onChange={e => setMontoTotal(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-base font-display font-bold text-slate-900 focus:ring-2 focus:ring-red-600 focus:bg-white outline-none"
            />
          </div>

          {/* Pago inmediato toggle */}
          <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pagoInmediato}
                onChange={e => {
                  setPagoInmediato(e.target.checked);
                  if (e.target.checked && !montoPagadoInicial) {
                    setMontoPagadoInicial(montoTotal);
                  }
                }}
                className="w-4 h-4 text-red-700 rounded border-slate-300 focus:ring-red-600"
              />
              <span className="text-sm font-semibold text-slate-800">
                ¿Registrar pago o abono inmediato en este momento?
              </span>
            </label>

            {pagoInmediato && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Monto Abonado ($)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={montoPagadoInicial}
                    onChange={e => setMontoPagadoInicial(e.target.value)}
                    placeholder={montoTotal || 'Monto a pagar'}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Método de Pago
                  </label>
                  <select
                    value={metodoPagoInicial}
                    onChange={e => setMetodoPagoInicial(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="EFECTIVO">Efectivo Caja</option>
                    <option value="BANCOLOMBIA">Bancolombia</option>
                    <option value="NEQUI">Nequi</option>
                    <option value="DAVIPLATA">Daviplata</option>
                    <option value="TARJETA">Tarjeta de Crédito/Débito</option>
                    <option value="OTRO">Otro</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Soporte / Comprobante */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Upload className="w-3.5 h-3.5 text-slate-400" /> Soporte / Factura Digital (Foto o PDF)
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

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Observaciones adicionales
            </label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={e => setObservaciones(e.target.value)}
              placeholder="Detalles sobre entregas, condiciones o pagos..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none text-slate-900 focus:bg-white"
            />
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" cargando={submitting}>
              Registrar Gasto
            </Button>
          </div>
        </form>
    </Modal>
  );
};
