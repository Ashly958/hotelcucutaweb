import React from 'react';
import { DollarSign, Clock, CheckCircle2, TrendingUp, AlertTriangle } from 'lucide-react';
import { MetricasGastosMes } from '../types/gastos.types';

interface GastosKPICardsProps {
  metricas: MetricasGastosMes | null;
  loading: boolean;
}

export const GastosKPICards: React.FC<GastosKPICardsProps> = ({ metricas, loading }) => {
  const formatoMoneda = (valor: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor || 0);
  };

  const totales = metricas?.totales || {
    total_gastos_causados: 0,
    total_pagado: 0,
    total_saldo_pendiente: 0,
    total_gastos_registrados: 0,
    flujo_caja_efectivo: 0,
  };

  const alertas = metricas?.alertas_vencimiento || [];
  const cantidadVencidos = alertas.filter(a => a.esta_vencido).length;

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-28 bg-slate-100 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Gastos Causados (Rojo Institucional Acento) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-soft flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Gastos Causados Mes
          </span>
          <div className="text-2xl font-display font-bold text-slate-900 tracking-tight">
            {formatoMoneda(totales.total_gastos_causados)}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {totales.total_gastos_registrados} obligaciones registradas
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 border border-red-200/70 flex items-center justify-center shadow-soft-xs">
          <DollarSign className="w-5 h-5" />
        </div>
      </div>

      {/* Total Pagado del Mes (Verde Suave) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-soft flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Abonado / Pagado
          </span>
          <div className="text-2xl font-display font-bold text-emerald-700 tracking-tight">
            {formatoMoneda(totales.total_pagado)}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            {totales.total_gastos_causados > 0
              ? `${Math.round((totales.total_pagado / totales.total_gastos_causados) * 100)}% cubierto del período`
              : '0% cubierto'}
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 flex items-center justify-center shadow-soft-xs">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Cuentas por Pagar (Ámbar Dorado) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-soft flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Cuentas por Pagar (Saldo)
          </span>
          <div className="text-2xl font-display font-bold text-amber-700 tracking-tight">
            {formatoMoneda(totales.total_saldo_pendiente)}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
            {cantidadVencidos > 0 ? (
              <span className="inline-flex items-center gap-0.5 text-rose-600 font-semibold">
                <AlertTriangle className="w-3 h-3" /> {cantidadVencidos} vencidas
              </span>
            ) : (
              <span>Compromisos por liquidar</span>
            )}
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200/70 flex items-center justify-center shadow-soft-xs">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* Flujo de Caja Real (Desembolsos) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-soft flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Salidas Efectivas de Caja
          </span>
          <div className="text-2xl font-display font-bold text-slate-900 tracking-tight">
            {formatoMoneda(totales.flujo_caja_efectivo)}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Desembolsado en este mes (tesorería)
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-700 border border-slate-200/70 flex items-center justify-center shadow-soft-xs">
          <TrendingUp className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
