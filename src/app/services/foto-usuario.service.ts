import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FotoUsuario {
  id: number;
  imagen: string;
  principal: boolean;
  descripcion: string;
  orden: number;
  fecha_subida: string;
}

export interface FotosResponse {
  fotos: FotoUsuario[];
  total_fotos: number;
}

export interface FotoUploadResponse {
  message: string;
  foto: FotoUsuario;
}

@Injectable({
  providedIn: 'root'
})
export class FotoUsuarioService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8000/api/users/usuarios/me/fotos/';

  /**
   * Obtiene todas las fotos del usuario actual
   */
  obtenerMisFotos(): Observable<FotosResponse> {
    return this.http.get<FotosResponse>(this.API_URL);
  }

  /**
   * Sube una nueva foto para el usuario actual
   * @param archivo - Archivo de imagen a subir
   * @param descripcion - Descripción opcional de la foto
   * @param principal - Si debe marcarse como foto principal
   */
  subirFoto(archivo: File, descripcion: string = '', principal: boolean = false): Observable<FotoUploadResponse> {
    const formData = new FormData();
    formData.append('imagen', archivo);
    formData.append('descripcion', descripcion);
    formData.append('principal', principal.toString());

    return this.http.post<FotoUploadResponse>(this.API_URL, formData);
  }

  /**
   * Marca una foto como principal
   * @param fotoId - ID de la foto a marcar como principal
   */
  marcarComoPrincipal(fotoId: number): Observable<any> {
    return this.http.patch(`${this.API_URL}/${fotoId}/principal`, {});
  }

  /**
   * Actualiza una foto existente
   * @param fotoId - ID de la foto a actualizar
   * @param datos - Datos a actualizar (descripción, orden, etc.)
   */
  actualizarFoto(fotoId: number, datos: Partial<FotoUsuario>): Observable<FotoUsuario> {
    return this.http.patch<FotoUsuario>(`${this.API_URL}/${fotoId}`, datos);
  }

  /**
   * Elimina una foto
   * @param fotoId - ID de la foto a eliminar
   */
  eliminarFoto(fotoId: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/${fotoId}`);
  }

  /**
   * Reordena las fotos del usuario
   * @param ordenFotos - Array con el nuevo orden de las fotos [{ id: 1, orden: 1 }, ...]
   */
  reordenarFotos(ordenFotos: { id: number; orden: number }[]): Observable<any> {
    return this.http.patch(`${this.API_URL}/reordenar`, { orden: ordenFotos });
  }

  /**
   * Valida un archivo antes de subirlo
   * @param archivo - Archivo a validar
   * @returns Objeto con isValid y mensaje de error si no es válido
   */
  validarArchivo(archivo: File): { isValid: boolean; error?: string } {
    // Validar tipo de archivo
    const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!tiposPermitidos.includes(archivo.type)) {
      return {
        isValid: false,
        error: 'Tipo de archivo no permitido. Solo se aceptan JPG, PNG, GIF y WebP.'
      };
    }

    // Validar tamaño (5MB máximo)
    const tamañoMaximo = 5 * 1024 * 1024; // 5MB en bytes
    if (archivo.size > tamañoMaximo) {
      return {
        isValid: false,
        error: 'El archivo es demasiado grande. Tamaño máximo: 5MB.'
      };
    }

    return { isValid: true };
  }

  /**
   * Obtiene una URL de vista previa para un archivo
   * @param archivo - Archivo del cual generar vista previa
   * @returns Promise con la URL de vista previa
   */
  generarVistaPrevia(archivo: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: any) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(archivo);
    });
  }
}
