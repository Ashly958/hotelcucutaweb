import React, { useState } from 'react';
import { LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Reserva, ConvertirReservaDTO } from '../types/reserva.types';
import { Modal, Button } from '@/components';

interface ModalCheckInReservaProps {
  abierto: boolean;
  reserva: Reserva | null;
  onCerrar: () => void;
  onConfirmar: (id: number, datos?: ConvertirReservaDTO) => Promise<any>;
}

export const ModalCheckInReserva: React.FC<ModalCheckInReservaProps> = ({
  abierto,
  reserva,
  onCerrar,
  onConfirmar,
}) => {
  const [abonoAdicional, setAbonoAdicional] = useState<number>(0);
  const [metodoPago, setMetodoPago] = useState<string>('efectivo');
  const [procesando, setProcesando] = useState<boolean>(false);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  if (!abierto || !reserva) return null;

  const handleConfirmar = async () => {
    setErrorLocal(null);
    setProcesando(true);
    try {
      await onConfirmar(reserva.id, {
        abono_adicional: Number(abonoAdicional) || 0,
        metodo_pago: metodoPago,
      });
      onCerrar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al realizar el check-in';
      setErrorLocal(msg);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Modal
      isOpen={abierto}
      onClose={onCerrar}
      title="Check-In desde Reserva"
      subtitle="Registrar ingreso del huésped a partir de su reserva"
      icon={<LogIn className="w-5 h-5 text-red-600" />}
      maxWidth="lg"
    >
      {errorLocal && (
        <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorLocal}</span>
        </div>
      )}

      <div className="space-y-4">
          {/* Ficha resumen */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Código Reserva:</span>
              <span className="font-mono font-bold text-slate-800">{reserva.codigo_reserva}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Huésped Titular:</span>
              <span className="font-semibold text-slate-900">{reserva.nombre_completo}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Habitación Asignada:</span>
              <span className="font-bold text-blue-700">Habitación {reserva.habitacion_numero || reserva.habitacion_id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Noches / Salida:</span>
              <span>{reserva.noches} noches (Hasta {reserva.fecha_salida})</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
              <span className="text-slate-500">Anticipo Registrado:</span>
              <span className="font-bold text-emerald-600">${reserva.abono_anticipo.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Saldo Pendiente:</span>
              <span className="font-bold text-amber-600">${reserva.saldo_pendiente.toLocaleString()}</span>
            </div>
          </div>

          {/* Abono adicional al ingreso */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Abono adicional al ingreso ($ Opcional)
            </label>
            <input
              type="number"
              min="0"
              value={abonoAdicional}
              onChange={(e) => setAbonoAdicional(Number(e.target.value))}
              placeholder="0"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Método de Pago para Abono</label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-red-600 focus:border-red-600"
            >
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta Débito / Crédito</option>
              <option value="transferencia">Transferencia (Nequi / Daviplata / Bancolombia)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onCerrar}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmar}
              cargando={procesando}
              icono={<CheckCircle2 className="w-4 h-4" />}
            >
              Confirmar Check-In
            </Button>
          </div>
        </div>
    </Modal>
  );
};
