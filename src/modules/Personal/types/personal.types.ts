export type TipoDocumentoPersonal = 'CC' | 'CE' | 'PASAPORTE' | 'PEP' | 'PPT';
export type ModalidadVinculacion = 'NOMINA' | 'OPS' | 'INFORMAL';
export type ModalidadPago = 'DIARIO' | 'QUINCENAL' | 'MENSUAL';
export type TipoCuenta = 'AHORROS' | 'CORRIENTE' | 'NEQUI' | 'DAVIPLATA' | 'EFECTIVO';
export type EstadoTurno = 'PENDIENTE' | 'LIQUIDADO';
export type EstadoAnticipo = 'PENDIENTE' | 'DESCONTADO' | 'ANULADO';
export type EstadoLiquidacion = 'PENDIENTE' | 'PAGADO' | 'ANULADO';

export interface Personal {
  id: number;
  nombres: string;
  apellidos: string;
  nombre_completo?: string;
  tipo_documento: TipoDocumentoPersonal;
  numero_documento: string;
  cargo: string;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  modalidad_vinculacion: ModalidadVinculacion;
  modalidad_pago: ModalidadPago;
  sueldo_base: number;
  tarifa_diaria: number;
  banco?: string | null;
  tipo_cuenta?: TipoCuenta | null;
  numero_cuenta?: string | null;
  fecha_ingreso?: string | null;
  activo: boolean;
  observaciones?: string | null;
  turnos?: TurnoPersonal[];
  anticipos?: AnticipoPersonal[];
  liquidaciones?: LiquidacionPersonal[];
  created_at?: string;
  updated_at?: string;
}

export interface TurnoPersonal {
  id: number;
  personal_id: number;
  fecha_turno: string;
  horas_trabajadas: number;
  valor_turno: number;
  concepto: string;
  estado: EstadoTurno;
  liquidado_en_id?: number | null;
  observaciones?: string | null;
  created_at?: string;
}

export interface AnticipoPersonal {
  id: number;
  personal_id: number;
  monto: number;
  fecha_anticipo: string;
  metodo_pago: string;
  motivo: string;
  estado: EstadoAnticipo;
  liquidado_en_id?: number | null;
  soporte_url?: string | null;
  observaciones?: string | null;
  registrado_por?: string | null;
  created_at?: string;
}

export interface LiquidacionPersonal {
  id: number;
  codigo_liquidacion: string;
  personal_id: number;
  personal?: Personal;
  periodo_mes: number;
  periodo_anio: number;
  fecha_inicio_corte: string;
  fecha_fin_corte: string;
  total_devengado: number;
  total_anticipos: number;
  otras_deducciones: number;
  total_neto_pagar: number;
  fecha_liquidacion: string;
  fecha_pago?: string | null;
  estado: EstadoLiquidacion;
  metodo_pago?: string | null;
  soporte_pago_url?: string | null;
  gasto_id?: number | null;
  observaciones?: string | null;
  registrado_por?: string | null;
  created_at?: string;
}

export interface PrevisualizacionLiquidacion {
  colaborador: Personal;
  periodo_mes: number;
  periodo_anio: number;
  fecha_inicio_corte: string;
  fecha_fin_corte: string;
  total_devengado: number;
  turnos_pendientes: TurnoPersonal[];
  anticipos_pendientes: AnticipoPersonal[];
  total_anticipos: number;
  otras_deducciones: number;
  total_neto_pagar: number;
}
