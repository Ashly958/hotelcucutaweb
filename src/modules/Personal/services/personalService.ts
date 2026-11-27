import { api } from '@/services/api';
import {
  Personal,
  TurnoPersonal,
  AnticipoPersonal,
  LiquidacionPersonal,
  PrevisualizacionLiquidacion,
} from '../types/personal.types';

export const personalService = {
  // Colaboradores
  async getPersonal(filtros: { activo?: boolean | 'todos'; cargo?: string; modalidad_vinculacion?: string; modalidad_pago?: string; search?: string } = {}) {
    const params = new URLSearchParams();
    if (filtros.activo !== undefined && filtros.activo !== 'todos') params.append('activo', String(filtros.activo));
    if (filtros.cargo && filtros.cargo !== 'todos') params.append('cargo', filtros.cargo);
    if (filtros.modalidad_vinculacion && filtros.modalidad_vinculacion !== 'todos') params.append('modalidad_vinculacion', filtros.modalidad_vinculacion);
    if (filtros.modalidad_pago && filtros.modalidad_pago !== 'todos') params.append('modalidad_pago', filtros.modalidad_pago);
    if (filtros.search) params.append('search', filtros.search);

    const response = await api.get<{ success: boolean; data: Personal[]; message: string }>(
      `/personal?${params.toString()}`
    );
    return response.data;
  },

  async getPersonalById(id: number) {
    const response = await api.get<{ success: boolean; data: Personal; message: string }>(`/personal/${id}`);
    return response.data;
  },

  async crearPersonal(data: Partial<Personal>) {
    const response = await api.post<{ success: boolean; data: Personal; message: string }>('/personal', data);
    return response.data;
  },

  async actualizarPersonal(id: number, data: Partial<Personal>) {
    const response = await api.put<{ success: boolean; data: Personal; message: string }>(`/personal/${id}`, data);
    return response.data;
  },

  async eliminarPersonal(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/personal/${id}`);
    return response.data;
  },

  // Turnos
  async getTurnos(personalId: number, mes?: number, anio?: number, estado?: string) {
    const params = new URLSearchParams();
    if (mes) params.append('mes', String(mes));
    if (anio) params.append('anio', String(anio));
    if (estado && estado !== 'todos') params.append('estado', estado);

    const response = await api.get<{
      success: boolean;
      data: {
        colaborador: Personal;
        turnos: TurnoPersonal[];
        total_pendientes_valor: number;
        total_pendientes_cantidad: number;
      };
      message: string;
    }>(`/personal/${personalId}/turnos?${params.toString()}`);
    return response.data;
  },

  async registrarTurno(personalId: number, data: { fecha_turno: string; horas_trabajadas?: number; valor_turno?: number; concepto?: string; observaciones?: string }) {
    const response = await api.post<{ success: boolean; data: TurnoPersonal; message: string }>(
      `/personal/${personalId}/turnos`,
      data
    );
    return response.data;
  },

  async eliminarTurno(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/turnos-personal/${id}`);
    return response.data;
  },

  // Anticipos
  async getAnticipos(personalId: number, mes?: number, anio?: number, estado?: string) {
    const params = new URLSearchParams();
    if (mes) params.append('mes', String(mes));
    if (anio) params.append('anio', String(anio));
    if (estado && estado !== 'todos') params.append('estado', estado);

    const response = await api.get<{
      success: boolean;
      data: {
        colaborador: Personal;
        anticipos: AnticipoPersonal[];
        total_pendientes: number;
      };
      message: string;
    }>(`/personal/${personalId}/anticipos?${params.toString()}`);
    return response.data;
  },

  async registrarAnticipo(personalId: number, formData: FormData) {
    const response = await api.post<{ success: boolean; data: AnticipoPersonal; message: string }>(
      `/personal/${personalId}/anticipos`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  async anularAnticipo(id: number) {
    const response = await api.delete<{ success: boolean; message: string }>(`/anticipos-personal/${id}`);
    return response.data;
  },

  // Liquidaciones
  async getLiquidaciones(filtros: { personal_id?: number | 'todos'; periodo_mes?: number | 'todos'; periodo_anio?: number | 'todos'; estado?: string } = {}) {
    const params = new URLSearchParams();
    if (filtros.personal_id && filtros.personal_id !== 'todos') params.append('personal_id', String(filtros.personal_id));
    if (filtros.periodo_mes && filtros.periodo_mes !== 'todos') params.append('periodo_mes', String(filtros.periodo_mes));
    if (filtros.periodo_anio && filtros.periodo_anio !== 'todos') params.append('periodo_anio', String(filtros.periodo_anio));
    if (filtros.estado && filtros.estado !== 'todos') params.append('estado', filtros.estado);

    const response = await api.get<{
      success: boolean;
      data: {
        data: LiquidacionPersonal[];
        current_page: number;
        last_page: number;
        total: number;
      };
      message: string;
    }>(`/liquidaciones-personal?${params.toString()}`);
    return response.data;
  },

  async previsualizarLiquidacion(personalId: number, params: { periodo_mes?: number; periodo_anio?: number; fecha_inicio_corte?: string; fecha_fin_corte?: string; otras_deducciones?: number }) {
    const query = new URLSearchParams();
    if (params.periodo_mes) query.append('periodo_mes', String(params.periodo_mes));
    if (params.periodo_anio) query.append('periodo_anio', String(params.periodo_anio));
    if (params.fecha_inicio_corte) query.append('fecha_inicio_corte', params.fecha_inicio_corte);
    if (params.fecha_fin_corte) query.append('fecha_fin_corte', params.fecha_fin_corte);
    if (params.otras_deducciones) query.append('otras_deducciones', String(params.otras_deducciones));

    const response = await api.get<{ success: boolean; data: PrevisualizacionLiquidacion; message: string }>(
      `/personal/${personalId}/liquidaciones/previsualizar?${query.toString()}`
    );
    return response.data;
  },

  async crearLiquidacion(personalId: number, data: {
    periodo_mes: number;
    periodo_anio: number;
    fecha_inicio_corte: string;
    fecha_fin_corte: string;
    total_devengado: number;
    total_anticipos?: number;
    otras_deducciones?: number;
    total_neto_pagar: number;
    fecha_liquidacion: string;
    observaciones?: string;
  }) {
    const response = await api.post<{ success: boolean; data: LiquidacionPersonal; message: string }>(
      `/personal/${personalId}/liquidaciones`,
      data
    );
    return response.data;
  },

  async pagarLiquidacion(liquidacionId: number, formData: FormData) {
    const response = await api.post<{ success: boolean; data: LiquidacionPersonal; message: string }>(
      `/liquidaciones-personal/${liquidacionId}/pagar`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },
};
