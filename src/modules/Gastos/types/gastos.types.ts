export type CategoriaGasto =
  | 'SERVICIOS_PUBLICOS'
  | 'NOMINA_PERSONAL'
  | 'PROVEEDORES_SUMINISTROS'
  | 'MANTENIMIENTO'
  | 'IMPUESTOS_TASAS'
  | 'GASTOS_OPERATIVOS';

export type EstadoGasto = 'PENDIENTE' | 'PARCIAL' | 'PAGADO' | 'ANULADO';

export interface Proveedor {
  id: number;
  razon_social: string;
  nit_o_cedula: string;
  contacto_nombre?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  banco?: string | null;
  tipo_cuenta?: 'AHORROS' | 'CORRIENTE' | null;
  numero_cuenta?: string | null;
  dias_credito: number;
  activo: boolean;
  observaciones?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface PagoGasto {
  id: number;
  gasto_id: number;
  monto: number;
  fecha_pago: string;
  metodo_pago: string;
  soporte_url?: string | null;
  comprobante_referencia?: string | null;
  notas?: string | null;
  registrado_por?: string | null;
  created_at?: string;
}

export interface Gasto {
  id: number;
  numero_comprobante?: string | null;
  concepto: string;
  categoria: CategoriaGasto;
  proveedor_id?: number | null;
  proveedor?: Proveedor | null;
  servicio_publico_id?: number | null;
  gasto_recurrente_id?: number | null;
  origen_tipo: 'MANUAL' | 'SERVICIO_PUBLICO' | 'NOMINA_LIQUIDACION' | 'RECURRENTE';
  origen_id?: number | null;
  numero_factura?: string | null;
  periodo_mes: number;
  periodo_anio: number;
  fecha_emision: string;
  fecha_vencimiento?: string | null;
  monto_total: number;
  monto_pagado: number;
  saldo_pendiente: number;
  estado: EstadoGasto;
  metodo_pago_ultimo?: string | null;
  soporte_url?: string | null;
  observaciones?: string | null;
  registrado_por?: string | null;
  pagos?: PagoGasto[];
  created_at?: string;
  updated_at?: string;
}

export interface GastoRecurrente {
  id: number;
  concepto: string;
  categoria: CategoriaGasto;
  proveedor_id?: number | null;
  proveedor?: Proveedor | null;
  monto_estimado: number;
  dia_pago_sugerido: number;
  activo: boolean;
  observaciones?: string | null;
}

export interface MetricasGastosMes {
  periodo: {
    mes: number;
    anio: number;
  };
  totales: {
    total_gastos_causados: number;
    total_pagado: number;
    total_saldo_pendiente: number;
    total_gastos_registrados: number;
    flujo_caja_efectivo: number;
  };
  desglose_categorias: Array<{
    categoria: CategoriaGasto;
    total: number;
    pagado: number;
    pendiente: number;
    cantidad: number;
    porcentaje: number;
  }>;
  desglose_estados: Array<{
    estado: EstadoGasto;
    cantidad: number;
    total: number;
  }>;
  alertas_vencimiento: Array<Gasto & { dias_para_vencer: number; esta_vencido: boolean }>;
  historico_ultimos_meses: Array<{
    anio: number;
    mes: number;
    etiqueta: string;
    total_causado: number;
    total_pagado: number;
    saldo_pendiente: number;
  }>;
}

export interface FiltrosGastos {
  periodo_mes?: number | 'todos';
  periodo_anio?: number | 'todos';
  categoria?: CategoriaGasto | 'todos';
  estado?: EstadoGasto | 'todos';
  proveedor_id?: number | 'todos';
  search?: string;
  page?: number;
  limit?: number;
}
