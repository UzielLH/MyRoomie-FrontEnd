import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { constApi } from '../envirioments/constApi';

const APIURL = constApi.APIURL;

// Interfaces para tipar las respuestas
export interface Usuario {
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
}

export interface AuthResponse {
  token: string;
  user: Usuario;
  message: string;
}

export interface FotoResponse {
  message: string;
  foto: {
    id: number;
    imagen: string;
    descripcion: string;
    principal: boolean;
    orden: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class SignUpService {
  private _http = inject(HttpClient);

  constructor() { }

  SignUp(user: any): Observable<AuthResponse> {
    return this._http.post<AuthResponse>(APIURL + 'users/auth/register/', user);
  }

  login(credentials: any): Observable<AuthResponse> {
    return this._http.post<AuthResponse>(APIURL + 'users/auth/login/', credentials);
  }

  SubirFoto(imagen: File, descripcion: string, principal: string | boolean): Observable<FotoResponse> {
    const formData = new FormData();
    formData.append('imagen', imagen);
    formData.append('descripcion', descripcion);
    formData.append('principal', principal.toString());
    
    return this._http.post<FotoResponse>(APIURL + 'users/usuarios/me/fotos/', formData);
  }
}