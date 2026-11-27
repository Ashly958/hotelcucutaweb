import React, { useState } from 'react';
import {
  DollarSign,
  Plus,
  RefreshCw,
  Building2,
  Calendar,
  Layers,
  ArrowLeft,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useGastos } from '../hooks/useGastos';
import { Gasto, CategoriaGasto, EstadoGasto } from '../types/gastos.types';
import { GastosKPICards } from '../components/GastosKPICards';
import { GastosTable } from '../components/GastosTable';
import { NuevoGastoModal } from '../components/NuevoGastoModal';
import { RegistrarAbonoModal } from '../components/RegistrarAbonoModal';
import { ProveedoresTab } from '../components/ProveedoresTab';
import { RecurrentesTab } from '../components/RecurrentesTab';
import { Loading, ErrorState, Button } from '@/components';

export const GastosPage: React.FC = () => {
  const {
    mes,
    anio,
    cambiarMes,
    categoriaFiltro,
    setCategoriaFiltro,
    estadoFiltro,
    setEstadoFiltro,
    search,
    setSearch,
    gastos,
    metricas,
    proveedores,
    recurrentes,
    cargando,
    error,
    syncing,
    recargar,
    crearGasto,
    registrarAbono,
    eliminarGasto,
    sincronizarServicios,
    crearProveedor,
    actualizarProveedor,
    eliminarProveedor,
    crearRecurrente,
    eliminarRecurrente,
    generarRecurrentesMes,
  } = useGastos();

  const [activeTab, setActiveTab] = useState<'gastos' | 'proveedores' | 'recurrentes'>('gastos');
  const [nuevoGastoOpen, setNuevoGastoOpen] = useState(false);
  const [abonoModalOpen, setAbonoModalOpen] = useState(false);
  const [gastoSeleccionado, setGastoSeleccionado] = useState<Gasto | null>(null);

  const mesesNombres = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  if (cargando && !metricas) {
    return <Loading mensaje="Cargando libro de gastos y obligaciones del hotel..." />;
  }

  if (error) {
    return <ErrorState mensaje={error} onReintentar={recargar} />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Top Header con Selector de Mes y Acciones Principales */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-red-700" /> Control de Gastos & Cuentas por Pagar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Gestión independiente de egresos operativos, servicios públicos, nómina y facturas de proveedores
          </p>
        </div>

        {/* Selector de Período y Botón Nuevo */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Navegador de Meses */}
          <div className="flex items-center bg-white p-1 rounded-2xl border border-slate-200/80 shadow-soft-xs">
            <button
              onClick={() => cambiarMes(-1)}
              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-50 transition"
              title="Mes Anterior"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="px-3 flex items-center gap-1.5 text-xs font-bold text-slate-800 min-w-[125px] justify-center">
              <Calendar className="w-3.5 h-3.5 text-red-700" />
              <span>
                {mesesNombres[mes - 1]} {anio}
              </span>
            </div>
            <button
              onClick={() => cambiarMes(1)}
              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-50 transition"
              title="Mes Siguiente"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Botón Sincronizar Servicios Públicos */}
          <Button
            variant="outline"
            size="md"
            onClick={sincronizarServicios}
            disabled={syncing}
            icono={<RefreshCw className={`w-3.5 h-3.5 text-slate-600 ${syncing ? 'animate-spin' : ''}`} />}
            title="Sincronizar y verificar recibos de servicios públicos hacia gastos"
          >
            Sincronizar Servicios
          </Button>

          {/* Botón Registrar Nuevo Gasto */}
          <Button
            variant="primary"
            size="md"
            onClick={() => setNuevoGastoOpen(true)}
            icono={<Plus className="w-4 h-4" />}
          >
            Registrar Gasto
          </Button>
        </div>
      </div>

      {/* Tarjetas KPI de Resumen del Período */}
      <GastosKPICards metricas={metricas} loading={cargando} />

      {/* Navegación por Pestañas */}
      <div className="flex border-b border-slate-200 space-x-6 text-xs sm:text-sm font-semibold">
        <button
          onClick={() => setActiveTab('gastos')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'gastos'
              ? 'border-red-700 text-red-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" /> Obligaciones & Cuentas por Pagar
        </button>

        <button
          onClick={() => setActiveTab('proveedores')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'proveedores'
              ? 'border-red-700 text-red-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" /> Proveedores & Insumos
        </button>

        <button
          onClick={() => setActiveTab('recurrentes')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'recurrentes'
              ? 'border-red-700 text-red-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RefreshCw className="w-4 h-4" /> Gastos Fijos / Recurrentes
        </button>
      </div>

      {/* Contenido según Pestaña Activa */}
      {activeTab === 'gastos' && (
        <div className="space-y-4">
          {/* Barra de Filtros */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/70 flex flex-wrap items-center justify-between gap-3 shadow-soft">
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              {/* Filtro Categoría */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={categoriaFiltro}
                  onChange={e => setCategoriaFiltro(e.target.value as CategoriaGasto | 'todos')}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold outline-none text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-600"
                >
                  <option value="todos">Todas las Categorías</option>
                  <option value="SERVICIOS_PUBLICOS">Servicios Públicos</option>
                  <option value="NOMINA_PERSONAL">Nómina / Personal</option>
                  <option value="PROVEEDORES_SUMINISTROS">Proveedores / Suministros</option>
                  <option value="MANTENIMIENTO">Mantenimiento</option>
                  <option value="IMPUESTOS_TASAS">Impuestos / Tasas</option>
                  <option value="GASTOS_OPERATIVOS">Operativos Varios</option>
                </select>
              </div>

              {/* Filtro Estado */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <select
                  value={estadoFiltro}
                  onChange={e => setEstadoFiltro(e.target.value as EstadoGasto | 'todos')}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold outline-none text-slate-800 focus:bg-white focus:ring-2 focus:ring-red-600"
                >
                  <option value="todos">Todos los Estados</option>
                  <option value="PENDIENTE">Solo Pendientes</option>
                  <option value="PARCIAL">Con Abono Parcial</option>
                  <option value="PAGADO">Totalmente Pagados</option>
                  <option value="ANULADO">Anulados</option>
                </select>
              </div>
            </div>

            {/* Buscador de texto */}
            <div className="w-full sm:w-64">
              <input
                type="text"
                placeholder="Buscar por concepto o factura..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full px-3.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-slate-900"
              />
            </div>
          </div>

          {/* Tabla de Gastos */}
          <GastosTable
            gastos={gastos}
            loading={cargando}
            onRegistrarAbono={g => {
              setGastoSeleccionado(g);
              setAbonoModalOpen(true);
            }}
            onVerDetalle={g => {
              setGastoSeleccionado(g);
              setAbonoModalOpen(true);
            }}
            onEliminarGasto={eliminarGasto}
          />
        </div>
      )}

      {activeTab === 'proveedores' && (
        <ProveedoresTab
          proveedores={proveedores}
          loading={cargando}
          onCrearProveedor={crearProveedor}
          onActualizarProveedor={actualizarProveedor}
          onEliminarProveedor={eliminarProveedor}
        />
      )}

      {activeTab === 'recurrentes' && (
        <RecurrentesTab
          recurrentes={recurrentes}
          proveedores={proveedores}
          loading={cargando}
          mesActual={mes}
          anioActual={anio}
          onCrearRecurrente={crearRecurrente}
          onEliminarRecurrente={eliminarRecurrente}
          onGenerarMes={generarRecurrentesMes}
        />
      )}

      {/* Modal Crear Gasto */}
      <NuevoGastoModal
        isOpen={nuevoGastoOpen}
        onClose={() => setNuevoGastoOpen(false)}
        onSuccess={recargar}
        onSubmit={crearGasto}
        proveedores={proveedores}
        mesActual={mes}
        anioActual={anio}
      />

      {/* Modal Registrar Abono */}
      <RegistrarAbonoModal
        isOpen={abonoModalOpen}
        onClose={() => {
          setAbonoModalOpen(false);
          setGastoSeleccionado(null);
        }}
        gasto={gastoSeleccionado}
        onSuccess={recargar}
        onSubmitAbono={registrarAbono}
      />
    </div>
  );
};
