import { api } from '@/services/api';
import {
  Gasto,
  Proveedor,
  GastoRecurrente,
  MetricasGastosMes,
  FiltrosGastos,
} from '../types/gastos.types';

export const gastosService = {
  // Gastos
  async getGastos(filtros: FiltrosGastos = {}) {
    const params = new URLSearchParams();
    if (filtros.periodo_anio !== undefined) params.append('periodo_anio', String(filtros.periodo_anio));
    if (filtros.periodo_mes !== undefined) params.append('periodo_mes', String(filtros.periodo_mes));
    if (filtros.categoria && filtros.categoria !== 'todos') params.append('categoria', filtros.categoria);
    if (filtros.estado && filtros.estado !== 'todos') params.append('estado', filtros.estado);
    if (filtros.proveedor_id && filtros.proveedor_id !== 'todos') params.append('proveedor_id', String(filtros.proveedor_id));
    if (filtros.search) params.append('search', filtros.search);
    if (filtros.page) params.append('page', String(filtros.page));
    if (filtros.limit) params.append('limit', String(filtros.limit));

    const response = await api.get<{
      success: boolean;
      data: {
        data: Gasto[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
      };
      message: string;
    }>(`/gastos?${params.toString()}`);
    return response.data;
  },

  async getGastoById(id: number) {
    const response = await api.get<{ success: boolean; data: Gasto; message: string }>(`/gastos/${id}`);
    return response.data;
  },

  async crearGasto(formData: FormData) {
    const response = await api.post<{ success: boolean; data: Gasto; message: string }>('/gastos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async actualizarGasto(id: number, formData: FormData) {
    const response = await api.post<{ success: boolean; data: Gasto; message: string }>(`/gastos/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async registrarAbono(gastoId: number, formData: FormData) {
    const response = await api.post<{ success: boolean; data: Gasto; message: string }>(
      `/gastos/${gastoId}/abonos`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  async eliminarGasto(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/gastos/${id}`);
    return response.data;
  },

  async sincronizarServicios() {
    const response = await api.post<{ success: boolean; data: { sincronizados: number }; message: string }>(
      '/gastos/sincronizar-servicios'
    );
    return response.data;
  },

  // Métricas Dashboard
  async getMetricasMes(mes: number, anio: number) {
    const response = await api.get<{ success: boolean; data: MetricasGastosMes; message: string }>(
      `/gastos/dashboard/metricas?periodo_mes=${mes}&periodo_anio=${anio}`
    );
    return response.data;
  },

  // Proveedores
  async getProveedores(activo?: boolean | 'todos', search?: string) {
    const params = new URLSearchParams();
    if (activo !== undefined && activo !== 'todos') params.append('activo', String(activo));
    if (search) params.append('search', search);

    const response = await api.get<{ success: boolean; data: Proveedor[]; message: string }>(
      `/proveedores?${params.toString()}`
    );
    return response.data;
  },

  async crearProveedor(data: Partial<Proveedor>) {
    const response = await api.post<{ success: boolean; data: Proveedor; message: string }>('/proveedores', data);
    return response.data;
  },

  async actualizarProveedor(id: number, data: Partial<Proveedor>) {
    const response = await api.put<{ success: boolean; data: Proveedor; message: string }>(`/proveedores/${id}`, data);
    return response.data;
  },

  async eliminarProveedor(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/proveedores/${id}`);
    return response.data;
  },

  // Gastos Recurrentes
  async getRecurrentes() {
    const response = await api.get<{ success: boolean; data: GastoRecurrente[]; message: string }>('/gastos-recurrentes');
    return response.data;
  },

  async crearRecurrente(data: Partial<GastoRecurrente>) {
    const response = await api.post<{ success: boolean; data: GastoRecurrente; message: string }>('/gastos-recurrentes', data);
    return response.data;
  },

  async generarRecurrentesMes(mes: number, anio: number) {
    const response = await api.post<{
      success: boolean;
      data: { generados: number; existentes: number; periodo_mes: number; periodo_anio: number };
      message: string;
    }>('/gastos-recurrentes/generar-mes', { periodo_mes: mes, periodo_anio: anio });
    return response.data;
  },

  async eliminarRecurrente(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/gastos-recurrentes/${id}`);
    return response.data;
  },
};
