import React, { useState } from 'react';
import { Proveedor } from '../types/gastos.types';
import { Plus, Search, Building2, Phone, Mail, CreditCard, Edit2, Trash2 } from 'lucide-react';
import { Button, Modal } from '@/components';
import Swal from 'sweetalert2';

interface ProveedoresTabProps {
  proveedores: Proveedor[];
  loading: boolean;
  onCrearProveedor: (data: Partial<Proveedor>) => Promise<unknown>;
  onActualizarProveedor: (id: number, data: Partial<Proveedor>) => Promise<unknown>;
  onEliminarProveedor: (id: number) => Promise<unknown>;
}

export const ProveedoresTab: React.FC<ProveedoresTabProps> = ({
  proveedores,
  loading,
  onCrearProveedor,
  onActualizarProveedor,
  onEliminarProveedor,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState<Proveedor | null>(null);

  // Form State
  const [razonSocial, setRazonSocial] = useState('');
  const [nitOCedula, setNitOCedula] = useState('');
  const [contactoNombre, setContactoNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [diasCredito, setDiasCredito] = useState(0);
  const [banco, setBanco] = useState('');
  const [tipoCuenta, setTipoCuenta] = useState<'AHORROS' | 'CORRIENTE'>('AHORROS');
  const [numeroCuenta, setNumeroCuenta] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const abrirCrear = () => {
    setEditando(null);
    setRazonSocial('');
    setNitOCedula('');
    setContactoNombre('');
    setTelefono('');
    setEmail('');
    setDireccion('');
    setDiasCredito(0);
    setBanco('');
    setTipoCuenta('AHORROS');
    setNumeroCuenta('');
    setObservaciones('');
    setModalOpen(true);
  };

  const abrirEditar = (p: Proveedor) => {
    setEditando(p);
    setRazonSocial(p.razon_social);
    setNitOCedula(p.nit_o_cedula);
    setContactoNombre(p.contacto_nombre || '');
    setTelefono(p.telefono || '');
    setEmail(p.email || '');
    setDireccion(p.direccion || '');
    setDiasCredito(p.dias_credito || 0);
    setBanco(p.banco || '');
    setTipoCuenta(p.tipo_cuenta || 'AHORROS');
    setNumeroCuenta(p.numero_cuenta || '');
    setObservaciones(p.observaciones || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!razonSocial.trim() || !nitOCedula.trim()) {
      Swal.fire('Campos requeridos', 'Razón social y NIT/Cédula son obligatorios', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const data: Partial<Proveedor> = {
        razon_social: razonSocial.trim(),
        nit_o_cedula: nitOCedula.trim(),
        contacto_nombre: contactoNombre.trim() || null,
        telefono: telefono.trim() || null,
        email: email.trim() || null,
        direccion: direccion.trim() || null,
        dias_credito: diasCredito,
        banco: banco.trim() || null,
        tipo_cuenta: tipoCuenta,
        numero_cuenta: numeroCuenta.trim() || null,
        observaciones: observaciones.trim() || null,
      };

      if (editando) {
        await onActualizarProveedor(editando.id, data);
        Swal.fire('Actualizado', 'Proveedor actualizado correctamente', 'success');
      } else {
        await onCrearProveedor(data);
        Swal.fire('Creado', 'Proveedor registrado exitosamente', 'success');
      }
      setModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al guardar proveedor';
      Swal.fire('Error', msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEliminar = (p: Proveedor) => {
    Swal.fire({
      title: '¿Eliminar proveedor?',
      text: `¿Deseas eliminar a ${p.razon_social}? Si tiene gastos históricos, solo se desactivará.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Sí, continuar',
      cancelButtonText: 'Cancelar',
    }).then(async res => {
      if (res.isConfirmed) {
        try {
          await onEliminarProveedor(p.id);
          Swal.fire('Eliminado', 'Proveedor procesado correctamente', 'success');
        } catch {
          Swal.fire('Error', 'No se pudo eliminar el proveedor', 'error');
        }
      }
    });
  };

  const proveedoresFiltrados = proveedores.filter(p => {
    const s = search.toLowerCase();
    return (
      p.razon_social.toLowerCase().includes(s) ||
      p.nit_o_cedula.toLowerCase().includes(s) ||
      (p.contacto_nombre && p.contacto_nombre.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-4">
      {/* Barra de Búsqueda y Botón Nuevo */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar proveedor o NIT..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 shadow-soft-xs text-slate-900"
          />
        </div>

        <Button
          variant="primary"
          onClick={abrirCrear}
          icono={<Plus className="w-4 h-4" />}
        >
          Nuevo Proveedor
        </Button>
      </div>

      {/* Lista de Proveedores */}
      {loading ? (
        <div className="p-8 text-center text-slate-500">Cargando proveedores...</div>
      ) : proveedoresFiltrados.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/70 shadow-soft">
          <Building2 className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <p className="text-slate-600 font-semibold font-display">No se encontraron proveedores registrados</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {proveedoresFiltrados.map(p => (
            <div
              key={p.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-display font-bold text-slate-900 text-base">
                      {p.razon_social}
                    </h4>
                    <span className="text-xs font-mono text-slate-400">NIT: {p.nit_o_cedula}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                      p.activo ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {p.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {p.contacto_nombre && (
                    <p className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">Contacto:</span> {p.contacto_nombre}
                    </p>
                  )}
                  {p.telefono && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> {p.telefono}
                    </p>
                  )}
                  {p.email && (
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> {p.email}
                    </p>
                  )}
                  {p.banco && (
                    <p className="flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" /> {p.banco} ({p.tipo_cuenta}) {p.numero_cuenta}
                    </p>
                  )}
                  <div className="pt-2">
                    <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200/70 rounded-md font-semibold text-[11px]">
                      Crédito: {p.dias_credito} días
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => abrirEditar(p)}
                  className="p-1.5 text-slate-400 hover:text-red-700 rounded-lg hover:bg-slate-50 transition"
                  title="Editar Proveedor"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleEliminar(p)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-50 transition"
                  title="Eliminar Proveedor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Crear / Editar Proveedor */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editando ? 'Editar Proveedor' : 'Nuevo Proveedor'}
        subtitle="Registro y contacto de empresas o distribuidores"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Razón Social / Nombre Comercial *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Distribuidora Textil del Norte SAS"
                  value={razonSocial}
                  onChange={e => setRazonSocial(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    NIT / Cédula *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: 900.123.456-1"
                    value={nitOCedula}
                    onChange={e => setNitOCedula(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Días de Crédito
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0 = Contado"
                    value={diasCredito}
                    onChange={e => setDiasCredito(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Persona de Contacto
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre asesor"
                    value={contactoNombre}
                    onChange={e => setContactoNombre(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="300 000 0000"
                    value={telefono}
                    onChange={e => setTelefono(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  placeholder="contacto@empresa.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
                />
              </div>

              {/* Datos Bancarios */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Datos de Transferencia Bancaria
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Banco (ej. Bancolombia)"
                    value={banco}
                    onChange={e => setBanco(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                  <select
                    value={tipoCuenta}
                    onChange={e => setTipoCuenta(e.target.value as 'AHORROS' | 'CORRIENTE')}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="AHORROS">Ahorros</option>
                    <option value="CORRIENTE">Corriente</option>
                  </select>
                  <input
                    type="text"
                    placeholder="N° de Cuenta"
                    value={numeroCuenta}
                    onChange={e => setNumeroCuenta(e.target.value)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button variant="primary" type="submit" cargando={submitting}>
                  Guardar Proveedor
                </Button>
              </div>
            </form>
      </Modal>
    </div>
  );
};
