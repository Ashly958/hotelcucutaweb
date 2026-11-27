import { useState, useEffect, useCallback } from 'react';
import { personalService } from '../services/personalService';
import {
  Personal,
  ModalidadVinculacion,
  ModalidadPago,
} from '../types/personal.types';

export function usePersonal() {
  const [personal, setPersonal] = useState<Personal[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filtroVinculacion, setFiltroVinculacion] = useState<ModalidadVinculacion | 'todos'>('todos');
  const [filtroPago, setFiltroPago] = useState<ModalidadPago | 'todos'>('todos');
  const [search, setSearch] = useState('');

  const cargarPersonal = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await personalService.getPersonal({
        modalidad_vinculacion: filtroVinculacion !== 'todos' ? filtroVinculacion : undefined,
        modalidad_pago: filtroPago !== 'todos' ? filtroPago : undefined,
        search: search.trim() || undefined,
      });
      if (res.success) {
        setPersonal(res.data);
      }
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'Error al cargar los colaboradores';
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }, [filtroVinculacion, filtroPago, search]);

  useEffect(() => {
    cargarPersonal();
  }, [cargarPersonal]);

  const crearPersonal = async (data: Partial<Personal>) => {
    const res = await personalService.crearPersonal(data);
    await cargarPersonal();
    return res;
  };

  const actualizarPersonal = async (id: number, data: Partial<Personal>) => {
    const res = await personalService.actualizarPersonal(id, data);
    await cargarPersonal();
    return res;
  };

  const eliminarPersonal = async (id: number) => {
    const res = await personalService.eliminarPersonal(id);
    await cargarPersonal();
    return res;
  };

  return {
    personal,
    cargando,
    error,
    filtroVinculacion,
    setFiltroVinculacion,
    filtroPago,
    setFiltroPago,
    search,
    setSearch,
    recargar: cargarPersonal,
    crearPersonal,
    actualizarPersonal,
    eliminarPersonal,
  };
}
