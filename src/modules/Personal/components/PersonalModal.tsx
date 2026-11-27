import React, { useState, useEffect } from 'react';
import { Phone, Mail, CreditCard, DollarSign } from 'lucide-react';
import {
  Personal,
  TipoDocumentoPersonal,
  ModalidadVinculacion,
  ModalidadPago,
  TipoCuenta,
} from '../types/personal.types';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface PersonalModalProps {
  isOpen: boolean;
  onClose: () => void;
  colaborador: Personal | null;
  onSuccess: () => void;
  onSubmit: (data: Partial<Personal>) => Promise<unknown>;
}

export const PersonalModal: React.FC<PersonalModalProps> = ({
  isOpen,
  onClose,
  colaborador,
  onSuccess,
  onSubmit,
}) => {
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumentoPersonal>('CC');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [cargo, setCargo] = useState('Camarera / Aseo');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [modalidadVinculacion, setModalidadVinculacion] = useState<ModalidadVinculacion>('INFORMAL');
  const [modalidadPago, setModalidadPago] = useState<ModalidadPago>('DIARIO');
  const [sueldoBase, setSueldoBase] = useState<string>('');
  const [tarifaDiaria, setTarifaDiaria] = useState<string>('');
  const [banco, setBanco] = useState('');
  const [tipoCuenta, setTipoCuenta] = useState<TipoCuenta>('NEQUI');
  const [numeroCuenta, setNumeroCuenta] = useState('');
  const [fechaIngreso, setFechaIngreso] = useState(new Date().toISOString().split('T')[0]);
  const [observaciones, setObservaciones] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (colaborador) {
      setNombres(colaborador.nombres);
      setApellidos(colaborador.apellidos);
      setTipoDocumento(colaborador.tipo_documento);
      setNumeroDocumento(colaborador.numero_documento);
      setCargo(colaborador.cargo);
      setTelefono(colaborador.telefono || '');
      setEmail(colaborador.email || '');
      setDireccion(colaborador.direccion || '');
      setModalidadVinculacion(colaborador.modalidad_vinculacion);
      setModalidadPago(colaborador.modalidad_pago);
      setSueldoBase(colaborador.sueldo_base ? String(colaborador.sueldo_base) : '');
      setTarifaDiaria(colaborador.tarifa_diaria ? String(colaborador.tarifa_diaria) : '');
      setBanco(colaborador.banco || '');
      setTipoCuenta(colaborador.tipo_cuenta || 'NEQUI');
      setNumeroCuenta(colaborador.numero_cuenta || '');
      setFechaIngreso(colaborador.fecha_ingreso || new Date().toISOString().split('T')[0]);
      setObservaciones(colaborador.observaciones || '');
    } else {
      setNombres('');
      setApellidos('');
      setTipoDocumento('CC');
      setNumeroDocumento('');
      setCargo('Camarera / Aseo');
      setTelefono('');
      setEmail('');
      setDireccion('');
      setModalidadVinculacion('INFORMAL');
      setModalidadPago('DIARIO');
      setSueldoBase('');
      setTarifaDiaria('50000');
      setBanco('');
      setTipoCuenta('NEQUI');
      setNumeroCuenta('');
      setFechaIngreso(new Date().toISOString().split('T')[0]);
      setObservaciones('');
    }
  }, [colaborador, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombres.trim() || !apellidos.trim() || !numeroDocumento.trim()) {
      Swal.fire('Campos requeridos', 'Nombres, apellidos y documento son obligatorios', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento.trim(),
        cargo: cargo.trim(),
        telefono: telefono.trim() || null,
        email: email.trim() || null,
        direccion: direccion.trim() || null,
        modalidad_vinculacion: modalidadVinculacion,
        modalidad_pago: modalidadPago,
        sueldo_base: parseFloat(sueldoBase) || 0,
        tarifa_diaria: parseFloat(tarifaDiaria) || 0,
        banco: banco.trim() || null,
        tipo_cuenta: tipoCuenta,
        numero_cuenta: numeroCuenta.trim() || null,
        fecha_ingreso: fechaIngreso || null,
        observaciones: observaciones.trim() || null,
      });

      Swal.fire({
        icon: 'success',
        title: colaborador ? 'Colaborador Actualizado' : 'Colaborador Registrado',
        timer: 1800,
        showConfirmButton: false,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Error al guardar colaborador');
      Swal.fire('Error', msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={colaborador ? 'Editar Ficha de Colaborador' : 'Registrar Nuevo Colaborador'}
      subtitle="Personal con nómina, contratistas OPS o personal por días/turnos"
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Identificación */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Nombres *
              </label>
              <input
                type="text"
                required
                value={nombres}
                onChange={e => setNombres(e.target.value)}
                placeholder="Ej: María Camila"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Apellidos *
              </label>
              <input
                type="text"
                required
                value={apellidos}
                onChange={e => setApellidos(e.target.value)}
                placeholder="Ej: Rodríguez Gómez"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Tipo Doc *
              </label>
              <select
                value={tipoDocumento}
                onChange={e => setTipoDocumento(e.target.value as TipoDocumentoPersonal)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              >
                <option value="CC">Cédula Ciudadanía (CC)</option>
                <option value="CE">Cédula Extranjería (CE)</option>
                <option value="PPT">Permiso PPT</option>
                <option value="PASAPORTE">Pasaporte</option>
                <option value="PEP">PEP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Número Documento *
              </label>
              <input
                type="text"
                required
                value={numeroDocumento}
                onChange={e => setNumeroDocumento(e.target.value)}
                placeholder="1090000000"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Cargo / Rol *
              </label>
              <input
                type="text"
                required
                value={cargo}
                onChange={e => setCargo(e.target.value)}
                placeholder="Ej: Camarera, Recepción, Mantenimiento"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Modalidad de Contrato y Pago */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-red-700" /> Esquema de Vinculación y Remuneración
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Modalidad de Vinculación
                </label>
                <select
                  value={modalidadVinculacion}
                  onChange={e => setModalidadVinculacion(e.target.value as ModalidadVinculacion)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                >
                  <option value="INFORMAL">Informal / Por Días / Destajo</option>
                  <option value="OPS">Prestación de Servicios (OPS / Honorarios)</option>
                  <option value="NOMINA">Nómina Laboral Formal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Frecuencia de Pago
                </label>
                <select
                  value={modalidadPago}
                  onChange={e => setModalidadPago(e.target.value as ModalidadPago)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                >
                  <option value="DIARIO">Diario / Por Turno Trabajado</option>
                  <option value="QUINCENAL">Quincenal (Cada 15 días)</option>
                  <option value="MENSUAL">Mensual</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Tarifa por Turno / Día ($)
                </label>
                <input
                  type="number"
                  step="any"
                  value={tarifaDiaria}
                  onChange={e => setTarifaDiaria(e.target.value)}
                  placeholder="Ej: 50000"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-display font-bold text-red-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Sueldo Base Mensual ($)
                </label>
                <input
                  type="number"
                  step="any"
                  value={sueldoBase}
                  onChange={e => setSueldoBase(e.target.value)}
                  placeholder="Ej: 1400000"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-display font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Contacto */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Teléfono / WhatsApp
              </label>
              <input
                type="text"
                value={telefono}
                onChange={e => setTelefono(e.target.value)}
                placeholder="310 000 0000"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Datos Bancarios */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-slate-600" /> Medio de Pago Bancario
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Banco (ej. Bancolombia, Nequi)"
                value={banco}
                onChange={e => setBanco(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
              />
              <select
                value={tipoCuenta}
                onChange={e => setTipoCuenta(e.target.value as TipoCuenta)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
              >
                <option value="NEQUI">Nequi</option>
                <option value="DAVIPLATA">Daviplata</option>
                <option value="AHORROS">Cuenta Ahorros</option>
                <option value="CORRIENTE">Cuenta Corriente</option>
                <option value="EFECTIVO">Efectivo en Recepción</option>
              </select>
              <input
                type="text"
                placeholder="N° de Cuenta o Celular"
                value={numeroCuenta}
                onChange={e => setNumeroCuenta(e.target.value)}
                className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" cargando={submitting}>
              {colaborador ? 'Guardar Cambios' : 'Registrar Colaborador'}
            </Button>
          </div>
        </form>
    </Modal>
  );
};
