import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { constApi } from '../envirioments/constApi';

export interface Propiedad {
  id: number;
  arrendador: number;
  arrendador_info?: {
    id: number;
    nombre: string;
    username: string;
    promedio_calificacion?: number;
    total_reviews?: number;
  };
  titulo: string;
  descripcion: string;
  direccion: string;
  ciudad: string;
  latitud: string | null;
  longitud: string | null;
  precio_mensual: string;
  habitaciones_disponibles: number;
  tipo: 'cuarto' | 'departamento' | 'casa';
  disponible: boolean;
  fecha_disponibilidad: string | null;
  fecha_creacion: string;
  fecha_actualizacion: string;
  amueblado: boolean;
  mascotas_permitidas: boolean;
  fumadores_permitidos: boolean;
  servicios: string;
  fotos?: FotoPropiedad[];
  // Campos opcionales de métricas/estadísticas (no siempre presentes en la respuesta del backend)
  vistas?: number;
  solicitudes?: number;
  dias_publicada?: number;
}

export interface FotoPropiedad {
  id: number;
  propiedad: number;
  imagen: string;
  principal: boolean;
  descripcion: string;
  orden: number;
  fecha_subida: string;
}

export interface PropiedadesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Propiedad[];
}

@Injectable({
  providedIn: 'root'
})
export class PropiedadService {
  private apiUrl = constApi.APIURL + 'propiedades/';

  constructor(private http: HttpClient) {}

  getPropiedades(): Observable<Propiedad[]> {
    return this.http.get<PropiedadesResponse>(this.apiUrl).pipe(
      map(response => response.results)
    );
  }

  getPropiedadById(id: number): Observable<Propiedad> {
    return this.http.get<Propiedad>(`${this.apiUrl}${id}/`);
  }

  getPropiedadesDisponibles(): Observable<Propiedad[]> {
    return this.http.get<PropiedadesResponse>(`${this.apiUrl}?disponible=true`).pipe(
      map(response => response.results)
    );
  }

  crearPropiedad(propiedad: Partial<Propiedad>): Observable<Propiedad> {
    return this.http.post<Propiedad>(this.apiUrl, propiedad);
  }

  actualizarPropiedad(id: number, propiedad: Partial<Propiedad>): Observable<Propiedad> {
    return this.http.put<Propiedad>(`${this.apiUrl}${id}/`, propiedad);
  }

  eliminarPropiedad(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${id}/`);
  }

  getMisPropiedades(): Observable<Propiedad[]> {
    return this.http.get<Propiedad[]>(`${this.apiUrl}mis_propiedades/`);
  }

  subirFotoPropiedad(propiedadId: number, imagen: File, descripcion: string = '', principal: boolean = false): Observable<any> {
    const formData = new FormData();
    formData.append('imagen', imagen);
    formData.append('descripcion', descripcion);
    formData.append('principal', principal.toString());
    
    return this.http.post(`${this.apiUrl}${propiedadId}/subir_foto/`, formData);
  }

  eliminarFotoPropiedad(propiedadId: number, fotoId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}${propiedadId}/eliminar_foto/${fotoId}/`);
  }

  marcarFotoComoPrincipal(propiedadId: number, fotoId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}${propiedadId}/foto_principal/${fotoId}/`, {});
  }

  // Métodos para gestión de propiedades
  obtenerPorId(id: number): Promise<Propiedad> {
    return this.getPropiedadById(id).toPromise().then(data => data as Propiedad);
  }

  actualizar(propiedad: Propiedad): Promise<Propiedad> {
    return this.actualizarPropiedad(propiedad.id, propiedad).toPromise().then(data => data as Propiedad);
  }

  actualizarDisponibilidad(cambios: {
    id: number;
    disponible: boolean;
    // Permitimos también null porque el modelo base permite string | null
    fecha_disponibilidad?: string | null;
    habitaciones_disponibles?: number;
  }): Promise<Propiedad> {
    return this.http.patch<Propiedad>(`${this.apiUrl}${cambios.id}/`, cambios).toPromise().then(data => data as Propiedad);
  }

  // Método más simple para solo cambiar disponibilidad
  toggleDisponibilidad(id: number, disponible: boolean): Observable<Propiedad> {
    return this.http.patch<Propiedad>(`${this.apiUrl}${id}/toggle_disponibilidad/`, { disponible });
  }
}
