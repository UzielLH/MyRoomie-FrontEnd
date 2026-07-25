import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { constApi } from '../envirioments/constApi';

const APIURL = constApi.APIURL;

// ==================== INTERFACES ====================

export interface Interes {
  id: number;
  nombre: string;
  fecha_creacion: string;
}

export interface Dealbreaker {
  id: number;
  nombre: string;
  fecha_creacion: string;
}

export interface Idioma {
  id: number;
  nombre: string;
  nivel: 'basico' | 'intermedio' | 'avanzado' | 'nativo';
  fecha_creacion: string;
}

export interface PerfilRoomie {
  id: number;
  presupuesto_min: number | null;
  presupuesto_max: number | null;
  zona_preferida: string;
  fumador: boolean;
  mascotas: boolean;
  horario_trabajo: string;
  nivel_limpieza: string;
  nivel_ruido: string;
  sociabilidad: string;
  visitas_frecuentes: boolean;
  biografia: string;
  buscando_desde: string | null;
  verificado: boolean;
  fecha_verificacion: string | null;
  fecha_creacion: string;
  fecha_actualizacion: string;
  intereses: Interes[];
  dealbreakers: Dealbreaker[];
}

export interface FotoUsuario {
  id: number;
  imagen: string;
  principal: boolean;
  descripcion: string;
  orden: number;
  fecha_subida: string;
}

export interface PerfilArrendador {
  id: number;
  tipo_arrendador: 'propietario' | 'inquilino_principal' | 'administrador';
  preferencia_genero: 'sin_preferencia' | 'hombres' | 'mujeres';
  edad_minima_inquilino: number | null;
  edad_maxima_inquilino: number | null;
  permite_mascotas: boolean;
  permite_fumadores: boolean;
  permite_visitas: boolean;
  permite_parejas: boolean;
  horario_silencio: string;
  internet_incluido: boolean;
  servicios_incluidos: boolean;
  limpieza_incluida: boolean;
  disponibilidad_comunicacion: string;
  nivel_involvement: 'muy_presente' | 'presente' | 'distante';
  flexible_en_reglas: 'muy_flexible' | 'flexible' | 'estricto' | 'muy_estricto';
  politica_deposito: string;
  politica_mantenimiento: string;
  politica_visitas_inspeccion: string;
  expectativas_inquilino: string;
  valores_importantes: string;
  dealbreakers_arrendador: string;
  estilo_resolucion_conflictos: 'directo' | 'mediador' | 'formal' | 'colaborativo';
  preferencia_duracion_contrato: 'corto_plazo' | 'mediano_plazo' | 'largo_plazo' | 'sin_preferencia';
  verificado: boolean;
  fecha_verificacion: string | null;
  propiedades_activas: number;
  biografia: string;
  tiempo_respuesta_promedio: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface UsuarioCompleto {
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono: string;
  fecha_nacimiento: string;
  rol: string;
  ocupacion: string;
  descripcion: string;
  fecha_registro: string;
  edad: number;
  promedio_calificacion: number | null;
  total_reviews: number;
  fotos: FotoUsuario[];
  foto_principal: string | null;
  idiomas: Idioma[];
  perfil_roomie: PerfilRoomie | null;
  perfil_arrendador: PerfilArrendador | null;
}

@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private _http = inject(HttpClient);

  // ==================== PERFIL COMPLETO ====================
  
  getPerfilCompleto(): Observable<UsuarioCompleto> {
    return this._http.get<UsuarioCompleto>(APIURL + 'users/perfil-completo/');
  }

  actualizarDatosBasicos(datos: Partial<UsuarioCompleto>): Observable<UsuarioCompleto> {
    return this._http.patch<UsuarioCompleto>(APIURL + 'users/perfil-completo/', datos);
  }

  // ==================== INTERESES ====================
  
  getIntereses(): Observable<Interes[]> {
    return this._http.get<Interes[]>(APIURL + 'users/intereses/');
  }

  agregarIntereses(nombres: string[]): Observable<Interes[]> {
    return this._http.post<Interes[]>(APIURL + 'users/intereses/', { nombres });
  }

  eliminarInteres(interesId: number): Observable<any> {
    return this._http.delete(APIURL + `users/intereses/${interesId}/`);
  }

  // ==================== DEALBREAKERS ====================
  
  getDealbreakers(): Observable<Dealbreaker[]> {
    return this._http.get<Dealbreaker[]>(APIURL + 'users/dealbreakers/');
  }

  agregarDealbreakers(nombres: string[]): Observable<Dealbreaker[]> {
    return this._http.post<Dealbreaker[]>(APIURL + 'users/dealbreakers/', { nombres });
  }

  eliminarDealbreaker(dealbreakerId: number): Observable<any> {
    return this._http.delete(APIURL + `users/dealbreakers/${dealbreakerId}/`);
  }

  // ==================== IDIOMAS ====================
  
  getIdiomas(): Observable<Idioma[]> {
    return this._http.get<Idioma[]>(APIURL + 'users/idiomas/');
  }

  agregarIdioma(idioma: { nombre: string; nivel: string }): Observable<Idioma> {
    return this._http.post<Idioma>(APIURL + 'users/idiomas/', idioma);
  }

  eliminarIdioma(idiomaId: number): Observable<any> {
    return this._http.delete(APIURL + `users/idiomas/${idiomaId}/`);
  }

  // ==================== PERFIL ROOMIE ====================
  
  getPerfilRoomie(): Observable<PerfilRoomie> {
    return this._http.get<PerfilRoomie>(APIURL + 'users/perfil-roomie/');
  }

  actualizarPerfilRoomie(perfil: Partial<PerfilRoomie>): Observable<PerfilRoomie> {
    return this._http.patch<PerfilRoomie>(APIURL + 'users/perfil-roomie/', perfil);
  }

  // ==================== PERFIL ARRENDADOR ====================
  
  getPerfilArrendador(): Observable<PerfilArrendador> {
    return this._http.get<PerfilArrendador>(APIURL + 'users/perfil-arrendador/');
  }

  actualizarPerfilArrendador(perfil: Partial<PerfilArrendador>): Observable<PerfilArrendador> {
    return this._http.patch<PerfilArrendador>(APIURL + 'users/perfil-arrendador/', perfil);
  }

  // ==================== BÚSQUEDA DE ROOMIES ====================
  
  buscarRoomies(filtros?: any): Observable<UsuarioCompleto[]> {
    return this._http.get<UsuarioCompleto[]>(APIURL + 'users/usuarios/roomies/', { params: filtros });
  }

  // ==================== BÚSQUEDA DE ARRENDADORES ====================
  
  buscarArrendadores(filtros?: any): Observable<UsuarioCompleto[]> {
    return this._http.get<UsuarioCompleto[]>(APIURL + 'users/usuarios/arrendadores/', { params: filtros });
  }

  // Obtener perfil de un usuario específico por ID
  getPerfilById(userId: number): Observable<UsuarioCompleto> {
    return this._http.get<UsuarioCompleto>(APIURL + `users/usuarios/${userId}/`);
  }

  // Obtener perfil completo de un usuario específico por ID (con toda la información)
  getPerfilCompletoById(userId: number): Observable<UsuarioCompleto> {
    // Usar el endpoint de roomies y filtrar por el usuario específico
    return this.buscarRoomies().pipe(
      map((roomies: UsuarioCompleto[]) => {
        const roomie = roomies.find(r => r.id === userId);
        if (!roomie) {
          throw new Error('Usuario no encontrado');
        }
        return roomie;
      })
    );
  }

  // Obtener perfil completo de un arrendador específico por ID (con toda la información)
  getPerfilArrendadorCompletoById(userId: number): Observable<UsuarioCompleto> {
    // Usar el endpoint de arrendadores y filtrar por el usuario específico
    return this.buscarArrendadores().pipe(
      map((arrendadores: UsuarioCompleto[]) => {
        const arrendador = arrendadores.find(a => a.id === userId);
        if (!arrendador) {
          throw new Error('Arrendador no encontrado');
        }
        return arrendador;
      })
    );
  }

  // Obtener perfil de un usuario específico por username
  getPerfilByUsername(username: string): Observable<UsuarioCompleto> {
    return this._http.get<UsuarioCompleto>(APIURL + `users/usuarios/username/${username}/`);
  }

  // ==================== REVIEWS ====================
  
  // Obtener reviews recibidas de un usuario
  getReviewsRecibidas(userId?: number): Observable<any[]> {
    const url = userId 
      ? APIURL + `reviews/?calificado=${userId}`
      : APIURL + 'reviews/mis_reviews_recibidas/';
    
    // Si es para un usuario específico, el endpoint devuelve respuesta paginada
    if (userId) {
      return this._http.get<{results: any[]}>(url).pipe(
        map(response => response.results)
      );
    }
    // Si es para el usuario actual, devuelve array directo
    return this._http.get<any[]>(url);
  }

  // Obtener reviews dadas por un usuario
  getReviewsDadas(userId?: number): Observable<any[]> {
    const url = userId 
      ? APIURL + `reviews/?calificador=${userId}`
      : APIURL + 'reviews/mis_reviews_dadas/';
    
    // Si es para un usuario específico, el endpoint devuelve respuesta paginada
    if (userId) {
      return this._http.get<{results: any[]}>(url).pipe(
        map(response => response.results)
      );
    }
    // Si es para el usuario actual, devuelve array directo
    return this._http.get<any[]>(url);
  }
}
