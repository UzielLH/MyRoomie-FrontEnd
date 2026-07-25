import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { constApi } from '../envirioments/constApi';

export interface Review {
  id: number;
  tipo: 'arrendador_a_inquilino' | 'inquilino_a_arrendador';
  calificador: number;
  calificador_info: {
    id: number;
    nombre: string;
    apellido: string;
    username: string;
    foto_principal: string | null;
  };
  calificado: number;
  calificado_info: {
    id: number;
    nombre: string;
    apellido: string;
    username: string;
    foto_principal: string | null;
  };
  propiedad: number | null;
  propiedad_info?: {
    id: number;
    titulo: string;
  };
  puntuacion_general: number;
  puntuacion_limpieza: number | null;
  puntuacion_comunicacion: number | null;
  puntuacion_respeto: number | null;
  comentario: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface ReviewsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Review[];
}

export interface RelacionUsuario {
  id: number;
  usuario1: number;
  usuario1_info: {
    id: number;
    nombre: string;
    username: string;
    rol: string;
  };
  usuario2: number;
  usuario2_info: {
    id: number;
    nombre: string;
    username: string;
    rol: string;
  };
  tipo_relacion: 'contacto_verificado' | 'renta_activa' | 'renta_finalizada';
  propiedad: number | null;
  propiedad_info?: {
    id: number;
    titulo: string;
    ciudad: string;
  };
  fecha_inicio: string;
  fecha_fin: string | null;
  activa: boolean;
  puede_review: boolean;
  notas: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface EstadisticasReview {
  total_reviews: number;
  promedio_general: number;
  promedio_limpieza: number;
  promedio_comunicacion: number;
  promedio_respeto: number;
}

export interface FiltrosReviews {
  calificado?: number;
  calificador?: number;
  tipo?: string;
  puntuacion_min?: number;
  puntuacion_max?: number;
  fecha_desde?: string;
  fecha_hasta?: string;
  ordenar_por?: 'fecha_creacion' | 'puntuacion_general' | 'puntuacion_limpieza';
  orden?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface VerificarRelacionResponse {
  puede_review: boolean;
  mensaje: string;
  relacion?: RelacionUsuario;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = constApi.APIURL + 'reviews/';
  private relacionesUrl = constApi.APIURL + 'relaciones/';

  constructor(private http: HttpClient) {}

  // ==================== REVIEWS ====================

  getReviewsPorCalificado(usuarioId: number): Observable<Review[]> {
    return this.http.get<ReviewsResponse>(`${this.apiUrl}?calificado=${usuarioId}`).pipe(
      map(response => response.results)
    );
  }

  getReviewsPorCalificador(usuarioId: number): Observable<Review[]> {
    return this.http.get<ReviewsResponse>(`${this.apiUrl}?calificador=${usuarioId}`).pipe(
      map(response => response.results)
    );
  }

  getMisReviewsRecibidas(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}mis_reviews_recibidas/`);
  }

  getMisReviewsDadas(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}mis_reviews_dadas/`);
  }

  getEstadisticas(): Observable<EstadisticasReview> {
    return this.http.get<EstadisticasReview>(`${this.apiUrl}estadisticas/`);
  }

  crearReview(review: Partial<Review>): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, review);
  }

  // Obtener reviews con filtros y paginación
  getReviewsConFiltros(filtros?: FiltrosReviews): Observable<ReviewsResponse> {
    let url = this.apiUrl;
    const params: string[] = [];

    if (filtros) {
      if (filtros.calificado) params.push(`calificado=${filtros.calificado}`);
      if (filtros.calificador) params.push(`calificador=${filtros.calificador}`);
      if (filtros.tipo) params.push(`tipo=${filtros.tipo}`);
      if (filtros.puntuacion_min) params.push(`puntuacion_min=${filtros.puntuacion_min}`);
      if (filtros.puntuacion_max) params.push(`puntuacion_max=${filtros.puntuacion_max}`);
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      if (filtros.ordenar_por) params.push(`ordering=${filtros.orden === 'desc' ? '-' : ''}${filtros.ordenar_por}`);
      if (filtros.page) params.push(`page=${filtros.page}`);
      if (filtros.page_size) params.push(`page_size=${filtros.page_size}`);
    }

    if (params.length > 0) {
      url += '?' + params.join('&');
    }

    return this.http.get<ReviewsResponse>(url);
  }

  // Obtener reviews recibidas con filtros y paginación
  getMisReviewsRecibidasConFiltros(filtros?: FiltrosReviews): Observable<ReviewsResponse> {
    let url = `${this.apiUrl}mis_reviews_recibidas/`;
    const params: string[] = [];

    if (filtros) {
      if (filtros.tipo) params.push(`tipo=${filtros.tipo}`);
      if (filtros.puntuacion_min) params.push(`puntuacion_min=${filtros.puntuacion_min}`);
      if (filtros.puntuacion_max) params.push(`puntuacion_max=${filtros.puntuacion_max}`);
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      if (filtros.ordenar_por) params.push(`ordering=${filtros.orden === 'desc' ? '-' : ''}${filtros.ordenar_por}`);
      if (filtros.page) params.push(`page=${filtros.page}`);
      if (filtros.page_size) params.push(`page_size=${filtros.page_size}`);
    }

    if (params.length > 0) {
      url += '?' + params.join('&');
    }

    return this.http.get<ReviewsResponse>(url);
  }

  // Obtener reviews dadas con filtros y paginación
  getMisReviewsDadasConFiltros(filtros?: FiltrosReviews): Observable<ReviewsResponse> {
    let url = `${this.apiUrl}mis_reviews_dadas/`;
    const params: string[] = [];

    if (filtros) {
      if (filtros.tipo) params.push(`tipo=${filtros.tipo}`);
      if (filtros.puntuacion_min) params.push(`puntuacion_min=${filtros.puntuacion_min}`);
      if (filtros.puntuacion_max) params.push(`puntuacion_max=${filtros.puntuacion_max}`);
      if (filtros.fecha_desde) params.push(`fecha_desde=${filtros.fecha_desde}`);
      if (filtros.fecha_hasta) params.push(`fecha_hasta=${filtros.fecha_hasta}`);
      if (filtros.ordenar_por) params.push(`ordering=${filtros.orden === 'desc' ? '-' : ''}${filtros.ordenar_por}`);
      if (filtros.page) params.push(`page=${filtros.page}`);
      if (filtros.page_size) params.push(`page_size=${filtros.page_size}`);
    }

    if (params.length > 0) {
      url += '?' + params.join('&');
    }

    return this.http.get<ReviewsResponse>(url);
  }

  // ==================== RELACIONES ====================

  getMisRelaciones(activas?: boolean, puedeReview?: boolean): Observable<RelacionUsuario[]> {
    let url = `${this.relacionesUrl}mis_relaciones/`;
    const params = [];
    
    if (activas !== undefined) {
      params.push(`activas=${activas}`);
    }
    if (puedeReview !== undefined) {
      params.push(`puede_review=${puedeReview}`);
    }
    
    if (params.length > 0) {
      url += '?' + params.join('&');
    }
    
    return this.http.get<RelacionUsuario[]>(url);
  }

  verificarRelacion(usuarioId: number, propiedadId?: number): Observable<VerificarRelacionResponse> {
    const body: any = { usuario_id: usuarioId };
    if (propiedadId) {
      body.propiedad_id = propiedadId;
    }
    return this.http.post<VerificarRelacionResponse>(`${this.relacionesUrl}verificar/`, body);
  }

  confirmarRenta(inquilinoId: number, propiedadId?: number): Observable<any> {
    const body: any = { inquilino_id: inquilinoId };
    if (propiedadId) {
      body.propiedad_id = propiedadId;
    }
    return this.http.post(`${this.relacionesUrl}confirmar_renta/`, body);
  }

  finalizarRelacion(relacionId: number): Observable<any> {
    return this.http.post(`${this.relacionesUrl}${relacionId}/finalizar/`, {});
  }

  // Obtener relación entre dos usuarios por propiedad
  getRelacionPorSolicitud(roomieId: number, arrendadorId: number, propiedadId?: number): Observable<RelacionUsuario | null> {
    return this.getMisRelaciones().pipe(
      map(relaciones => {
        return relaciones.find(rel => {
          const esUsuario1 = (rel.usuario1 === roomieId && rel.usuario2 === arrendadorId) || 
                            (rel.usuario1 === arrendadorId && rel.usuario2 === roomieId);
          const mismaPropiedad = propiedadId ? rel.propiedad === propiedadId : true;
          return esUsuario1 && mismaPropiedad;
        }) || null;
      })
    );
  }

  crearRelacion(usuarioId: number, tipoRelacion: string, propiedadId?: number, notas?: string): Observable<RelacionUsuario> {
    const body: any = {
      usuario2: usuarioId,
      tipo_relacion: tipoRelacion
    };
    if (propiedadId) {
      body.propiedad = propiedadId;
    }
    if (notas) {
      body.notas = notas;
    }
    return this.http.post<RelacionUsuario>(this.relacionesUrl, body);
  }

  // Verificar si existe una review
  verificarReviewExistente(calificadoId: number, propiedadId?: number): Observable<{existe: boolean, review?: Review}> {
    let url = `${this.apiUrl}verificar-existente/?calificado_id=${calificadoId}`;
    if (propiedadId) {
      url += `&propiedad_id=${propiedadId}`;
    }
    return this.http.get<{existe: boolean, review?: Review}>(url);
  }

  // Actualizar una review existente
  actualizarReview(reviewId: number, review: Partial<Review>): Observable<Review> {
    return this.http.patch<Review>(`${this.apiUrl}${reviewId}/`, review);
  }
}
