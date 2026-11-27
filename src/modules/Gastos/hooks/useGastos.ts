import { useState, useEffect, useCallback } from 'react';
import { gastosService } from '../services/gastosService';
import {
  Gasto,
  Proveedor,
  GastoRecurrente,
  MetricasGastosMes,
  CategoriaGasto,
  EstadoGasto,
} from '../types/gastos.types';
import Swal from 'sweetalert2';

export function useGastos() {
  const hoy = new Date();
  const [mes, setMes] = useState<number>(hoy.getMonth() + 1);
  const [anio, setAnio] = useState<number>(hoy.getFullYear());

  const [categoriaFiltro, setCategoriaFiltro] = useState<CategoriaGasto | 'todos'>('todos');
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoGasto | 'todos'>('todos');
  const [proveedorFiltro, setProveedorFiltro] = useState<number | 'todos'>('todos');
  const [search, setSearch] = useState('');

  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [metricas, setMetricas] = useState<MetricasGastosMes | null>(null);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [recurrentes, setRecurrentes] = useState<GastoRecurrente[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [resGastos, resMetricas, resProveedores, resRecurrentes] = await Promise.all([
        gastosService.getGastos({
          periodo_mes: mes,
          periodo_anio: anio,
          categoria: categoriaFiltro,
          estado: estadoFiltro,
          proveedor_id: proveedorFiltro,
          search: search.trim() || undefined,
        }),
        gastosService.getMetricasMes(mes, anio),
        gastosService.getProveedores(),
        gastosService.getRecurrentes(),
      ]);

      if (resGastos.success) setGastos(resGastos.data.data);
      if (resMetricas.success) setMetricas(resMetricas.data);
      if (resProveedores.success) setProveedores(resProveedores.data);
      if (resRecurrentes.success) setRecurrentes(resRecurrentes.data);
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'Error al cargar los gastos del hotel';
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }, [mes, anio, categoriaFiltro, estadoFiltro, proveedorFiltro, search]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const cambiarMes = (delta: number) => {
    let nuevoMes = mes + delta;
    let nuevoAnio = anio;
    if (nuevoMes > 12) {
      nuevoMes = 1;
      nuevoAnio += 1;
    } else if (nuevoMes < 1) {
      nuevoMes = 12;
      nuevoAnio -= 1;
    }
    setMes(nuevoMes);
    setAnio(nuevoAnio);
  };

  const crearGasto = async (formData: FormData) => {
    const res = await gastosService.crearGasto(formData);
    await cargarDatos();
    return res;
  };

  const registrarAbono = async (gastoId: number, formData: FormData) => {
    const res = await gastosService.registrarAbono(gastoId, formData);
    await cargarDatos();
    return res;
  };

  const eliminarGasto = async (id: number) => {
    const res = await gastosService.eliminarGasto(id);
    await cargarDatos();
    return res;
  };

  const sincronizarServicios = async () => {
    setSyncing(true);
    try {
      const res = await gastosService.sincronizarServicios();
      Swal.fire({
        icon: 'success',
        title: 'Servicios Sincronizados',
        text: `Se verificaron y sincronizaron ${res.data.sincronizados} recibos hacia el libro de gastos.`,
      });
      await cargarDatos();
    } catch {
      Swal.fire('Error', 'No se pudieron sincronizar los servicios públicos', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const crearProveedor = async (data: Partial<Proveedor>) => {
    const res = await gastosService.crearProveedor(data);
    await cargarDatos();
    return res;
  };

  const actualizarProveedor = async (id: number, data: Partial<Proveedor>) => {
    const res = await gastosService.actualizarProveedor(id, data);
    await cargarDatos();
    return res;
  };

  const eliminarProveedor = async (id: number) => {
    const res = await gastosService.eliminarProveedor(id);
    await cargarDatos();
    return res;
  };

  const crearRecurrente = async (data: Partial<GastoRecurrente>) => {
    const res = await gastosService.crearRecurrente(data);
    await cargarDatos();
    return res;
  };

  const eliminarRecurrente = async (id: number) => {
    const res = await gastosService.eliminarRecurrente(id);
    await cargarDatos();
    return res;
  };

  const generarRecurrentesMes = async (m: number, a: number) => {
    const res = await gastosService.generarRecurrentesMes(m, a);
    await cargarDatos();
    return res.data;
  };

  return {
    mes,
    setMes,
    anio,
    setAnio,
    cambiarMes,
    categoriaFiltro,
    setCategoriaFiltro,
    estadoFiltro,
    setEstadoFiltro,
    proveedorFiltro,
    setProveedorFiltro,
    search,
    setSearch,
    gastos,
    metricas,
    proveedores,
    recurrentes,
    cargando,
    error,
    syncing,
    recargar: cargarDatos,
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
  };
}
