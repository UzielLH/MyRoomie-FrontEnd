import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { constApi } from '../envirioments/constApi';

const APIURL = constApi.APIURL;

// ==================== INTERFACES ====================

export interface Habitacion {
  id: number;
  nombre: string;
  precio: number;
  disponible: boolean;
  descripcion?: string;
  metros_cuadrados?: number;
  amueblada?: boolean;
  ventana?: boolean;
  bano_privado?: boolean;
}

export interface SolicitudRenta {
  id: number;
  roomie_id: number;
  arrendador_id: number;
  propiedad_id?: number;
  habitacion_id?: number;
  fecha_inicio_deseada: string;
  duracion_meses: number;
  presupuesto_ofrecido: number;
  mensaje_personal: string;
  estado: 'pendiente' | 'aceptada' | 'rechazada' | 'cancelada';
  fecha_creacion: string;
  fecha_respuesta?: string;
  mensaje_respuesta?: string;
  
  // Datos relacionados (para mostrar en la UI)
  roomie?: {
    id: number;
    nombre: string;
    apellido: string;
    foto_principal?: string;
    edad: number;
    ocupacion: string;
    promedio_calificacion?: number;
  };
  
  arrendador?: {
    id: number;
    nombre: string;
    apellido: string;
    foto_principal?: string;
    promedio_calificacion?: number;
  };
  
  habitacion?: Habitacion;
  
  propiedad?: {
    id: number;
    titulo: string;
    direccion: string;
    precio_base: number;
  };
}

export interface CrearSolicitudRenta {
  arrendador: number;
  propiedad?: number;
  fecha_inicio_deseada: string;
  duracion_meses: number;
  presupuesto_ofrecido: number;
  mensaje_personal: string;
}

export interface ResponderSolicitud {
  estado: 'aceptada' | 'rechazada';
  mensaje_respuesta?: string;
}

export interface FiltrosSolicitudes {
  estado?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  ordenar_por?: 'fecha_creacion' | 'fecha_inicio_deseada' | 'presupuesto_ofrecido';
  orden?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface RespuestaPaginada<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

@Injectable({
  providedIn: 'root'
})
export class SolicitudRentaService {
  private _http = inject(HttpClient);

  // ==================== SOLICITUDES PARA ROOMIES ====================
  
  // Crear una nueva solicitud de renta
  crearSolicitud(solicitud: CrearSolicitudRenta): Observable<SolicitudRenta> {
    return this._http.post<SolicitudRenta>(APIURL + 'solicitudes/', solicitud);
  }

  // Obtener solicitudes enviadas por el roomie actual
  getMisSolicitudesEnviadas(filtros?: FiltrosSolicitudes): Observable<RespuestaPaginada<SolicitudRenta>> {
    return this._http.get<RespuestaPaginada<SolicitudRenta>>(APIURL + 'solicitudes/mis-solicitudes-enviadas/', { params: filtros as any });
  }

  // Cancelar una solicitud enviada
  cancelarSolicitud(solicitudId: number): Observable<SolicitudRenta> {
    return this._http.patch<SolicitudRenta>(APIURL + `solicitudes/${solicitudId}/`, { estado: 'cancelada' });
  }

  // ==================== SOLICITUDES PARA ARRENDADORES ====================
  
  // Obtener solicitudes recibidas por el arrendador actual
  getMisSolicitudesRecibidas(filtros?: FiltrosSolicitudes): Observable<RespuestaPaginada<SolicitudRenta>> {
    return this._http.get<RespuestaPaginada<SolicitudRenta>>(APIURL + 'solicitudes/mis-solicitudes-recibidas/', { params: filtros as any });
  }

  // Responder a una solicitud (aceptar o rechazar)
  responderSolicitud(solicitudId: number, respuesta: ResponderSolicitud): Observable<SolicitudRenta> {
    return this._http.patch<SolicitudRenta>(APIURL + `solicitudes/${solicitudId}/responder/`, respuesta);
  }

  // Finalizar una renta (activa la posibilidad de reviews)
  finalizarRenta(solicitudId: number): Observable<any> {
    return this._http.post(APIURL + `solicitudes/${solicitudId}/finalizar-renta/`, {});
  }

  // ==================== CONSULTAS GENERALES ====================
  
  // Obtener una solicitud específica por ID
  getSolicitudById(solicitudId: number): Observable<SolicitudRenta> {
    return this._http.get<SolicitudRenta>(APIURL + `solicitudes/${solicitudId}/`);
  }

  // Verificar si ya existe una solicitud pendiente entre un roomie y arrendador
  verificarSolicitudExistente(arrendadorId: number, propiedadId?: number): Observable<{ existe: boolean; solicitud?: SolicitudRenta }> {
    const params: any = { arrendador_id: arrendadorId };
    if (propiedadId) {
      params.propiedad_id = propiedadId;
    }
    return this._http.get<{ existe: boolean; solicitud?: SolicitudRenta }>(APIURL + 'solicitudes/verificar-existente/', { params });
  }

  // ==================== ESTADÍSTICAS ====================
  
  // Obtener estadísticas de solicitudes para roomies
  getEstadisticasRoomie(): Observable<{
    total_enviadas: number;
    pendientes: number;
    aceptadas: number;
    rechazadas: number;
    canceladas: number;
  }> {
    return this._http.get<any>(APIURL + 'solicitudes/estadisticas-roomie/');
  }

  // Obtener estadísticas de solicitudes para arrendadores
  getEstadisticasArrendador(): Observable<{
    total_recibidas: number;
    pendientes: number;
    aceptadas: number;
    rechazadas: number;
  }> {
    return this._http.get<any>(APIURL + 'solicitudes/estadisticas-arrendador/');
  }

  // ==================== HABITACIONES ====================
  
  // Obtener habitaciones disponibles de una propiedad
  getHabitacionesDisponibles(propiedadId: number): Observable<Habitacion[]> {
    return this._http.get<Habitacion[]>(APIURL + `propiedades/${propiedadId}/habitaciones/`);
  }

  // ==================== UTILIDADES ====================
  
  // Formatear estado de solicitud para mostrar en UI
  formatearEstado(estado: string): string {
    const estados: { [key: string]: string } = {
      'pendiente': 'Pendiente',
      'aceptada': 'Aceptada',
      'rechazada': 'Rechazada',
      'cancelada': 'Cancelada'
    };
    return estados[estado] || estado;
  }

  // Obtener color para el estado
  getColorEstado(estado: string): string {
    const colores: { [key: string]: string } = {
      'pendiente': '#ffc107',
      'aceptada': '#28a745',
      'rechazada': '#dc3545',
      'cancelada': '#6c757d'
    };
    return colores[estado] || '#6c757d';
  }

  // Verificar si una solicitud puede ser editada/cancelada
  puedeEditarSolicitud(solicitud: SolicitudRenta): boolean {
    return solicitud.estado === 'pendiente';
  }

  // Verificar si una solicitud puede ser respondida
  puedeResponderSolicitud(solicitud: SolicitudRenta): boolean {
    return solicitud.estado === 'pendiente';
  }
}
