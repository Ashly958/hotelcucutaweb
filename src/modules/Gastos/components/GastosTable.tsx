import React from 'react';
import { Gasto, CategoriaGasto } from '../types/gastos.types';
import { CreditCard, Eye, Trash2, Calendar, FileText, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

interface GastosTableProps {
  gastos: Gasto[];
  loading: boolean;
  onRegistrarAbono: (gasto: Gasto) => void;
  onVerDetalle: (gasto: Gasto) => void;
  onEliminarGasto: (id: number) => void;
}

export const GastosTable: React.FC<GastosTableProps> = ({
  gastos,
  loading,
  onRegistrarAbono,
  onVerDetalle,
  onEliminarGasto,
}) => {
  const formatoMoneda = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const categoriaEtiqueta: Record<CategoriaGasto, { label: string; color: string }> = {
    SERVICIOS_PUBLICOS: { label: 'Servicios Públicos', color: 'bg-blue-50 text-blue-700 border-blue-200/80' },
    NOMINA_PERSONAL: { label: 'Nómina / Personal', color: 'bg-red-50 text-red-700 border-red-200/80' },
    PROVEEDORES_SUMINISTROS: { label: 'Proveedores / Insumos', color: 'bg-amber-50 text-amber-700 border-amber-200/80' },
    MANTENIMIENTO: { label: 'Mantenimiento', color: 'bg-orange-50 text-orange-700 border-orange-200/80' },
    IMPUESTOS_TASAS: { label: 'Impuestos / Tasas', color: 'bg-purple-50 text-purple-700 border-purple-200/80' },
    GASTOS_OPERATIVOS: { label: 'Operativos Varios', color: 'bg-slate-50 text-slate-700 border-slate-200/80' },
  };

  const handleConfirmarEliminar = (gasto: Gasto) => {
    Swal.fire({
      title: '¿Eliminar o Anular Gasto?',
      text: `¿Estás seguro de anular el comprobante ${gasto.numero_comprobante || gasto.concepto}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, anular',
      cancelButtonText: 'Cancelar',
    }).then(result => {
      if (result.isConfirmed) {
        onEliminarGasto(gasto.id);
      }
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center text-slate-500 shadow-soft border border-slate-200/70">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-700 mb-3" />
        <p className="text-sm font-medium">Cargando gastos del hotel...</p>
      </div>
    );
  }

  if (gastos.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-slate-200/70">
        <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
        <h4 className="text-base font-bold text-slate-800 font-display">
          No hay gastos registrados en este período
        </h4>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Utiliza el botón superior para registrar un nuevo gasto o genera los gastos recurrentes del mes.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-slate-200/70 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
            <tr>
              <th className="py-3.5 px-4">Comprobante</th>
              <th className="py-3.5 px-4">Concepto & Categoría</th>
              <th className="py-3.5 px-4">Beneficiario / Proveedor</th>
              <th className="py-3.5 px-4">Fechas</th>
              <th className="py-3.5 px-4 text-right">Monto Total</th>
              <th className="py-3.5 px-4 text-right">Abonado</th>
              <th className="py-3.5 px-4 text-right">Saldo Pendiente</th>
              <th className="py-3.5 px-4 text-center">Estado</th>
              <th className="py-3.5 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {gastos.map(g => {
              const cat = categoriaEtiqueta[g.categoria] || {
                label: g.categoria,
                color: 'bg-slate-50 text-slate-700 border-slate-200',
              };

              const hoy = new Date().toISOString().split('T')[0];
              const estaVencido =
                g.fecha_vencimiento &&
                g.fecha_vencimiento < hoy &&
                (g.estado === 'PENDIENTE' || g.estado === 'PARCIAL');

              return (
                <tr key={g.id} className="hover:bg-slate-50/70 transition-colors">
                  {/* Comprobante */}
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {g.numero_comprobante || `GAS-${g.id}`}
                    </span>
                    {g.numero_factura && (
                      <div className="text-[11px] text-slate-400 font-normal">
                        Fact: {g.numero_factura}
                      </div>
                    )}
                  </td>

                  {/* Concepto & Categoría */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-semibold text-slate-800 line-clamp-1">
                      {g.concepto}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 text-[10px] font-bold rounded-md border ${cat.color}`}
                    >
                      {cat.label}
                    </span>
                  </td>

                  {/* Beneficiario */}
                  <td className="py-3.5 px-4">
                    <span className="text-slate-700 font-medium text-xs">
                      {g.proveedor ? g.proveedor.razon_social : (g.observaciones?.includes('para ') ? 'Personal' : 'General')}
                    </span>
                  </td>

                  {/* Fechas */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{g.fecha_emision}</span>
                    </div>
                    {g.fecha_vencimiento && (
                      <div
                        className={`flex items-center gap-1 text-[11px] mt-0.5 ${
                          estaVencido ? 'text-rose-600 font-bold' : 'text-slate-400'
                        }`}
                      >
                        {estaVencido && <AlertCircle className="w-3 h-3 text-rose-600" />}
                        <span>Vence: {g.fecha_vencimiento}</span>
                      </div>
                    )}
                  </td>

                  {/* Monto Total */}
                  <td className="py-3.5 px-4 text-right font-display font-bold text-slate-900">
                    {formatoMoneda(g.monto_total)}
                  </td>

                  {/* Abonado */}
                  <td className="py-3.5 px-4 text-right font-display font-semibold text-emerald-700">
                    {formatoMoneda(g.monto_pagado)}
                  </td>

                  {/* Saldo Pendiente */}
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`font-display font-bold ${
                        g.saldo_pendiente > 0 ? 'text-amber-700' : 'text-slate-300'
                      }`}
                    >
                      {formatoMoneda(g.saldo_pendiente)}
                    </span>
                  </td>

                  {/* Estado */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    {g.estado === 'PAGADO' && (
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        Pagado
                      </span>
                    )}
                    {g.estado === 'PARCIAL' && (
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200/80">
                        Abono Parcial
                      </span>
                    )}
                    {g.estado === 'PENDIENTE' && (
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-200/80">
                        Pendiente
                      </span>
                    )}
                    {g.estado === 'ANULADO' && (
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-200/80">
                        Anulado
                      </span>
                    )}
                  </td>

                  {/* Acciones */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      {g.saldo_pendiente > 0 && g.estado !== 'ANULADO' && (
                        <button
                          onClick={() => onRegistrarAbono(g)}
                          title="Registrar Abono"
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/70 rounded-xl transition-all shadow-soft-xs"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => onVerDetalle(g)}
                        title="Ver Detalle y Pagos"
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/70 rounded-xl transition-all shadow-soft-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {g.estado !== 'ANULADO' && (
                        <button
                          onClick={() => handleConfirmarEliminar(g)}
                          title="Anular Gasto"
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 rounded-xl transition-all shadow-soft-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
