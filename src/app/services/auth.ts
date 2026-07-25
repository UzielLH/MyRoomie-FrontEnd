import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private authStateSubject = new BehaviorSubject<boolean>(this.hasUserData());
  
  // Observable para el estado de autenticación
  public authState$ = this.authStateSubject.asObservable();

  constructor() {
    // Verificar estado inicial al cargar el servicio
    this.updateAuthState();
  }

  // Verifica si hay datos de usuario en localStorage
  private hasUserData(): boolean {
    const userData = localStorage.getItem('signupData');
    return userData !== null && userData !== undefined;
  }

  // Actualiza el estado de autenticación
  updateAuthState(): void {
    const isLoggedIn = this.hasUserData();
    console.log('Actualizando estado de auth:', isLoggedIn);
    this.authStateSubject.next(isLoggedIn);
  }

  // Obtiene el rol del usuario desde signupData
  getUserRole(): 'inquilino' | 'arrendador' | 'administrador' {
    const userData = localStorage.getItem('signupData');
    if (userData) {
      try {
        const parsedData = JSON.parse(userData);
        return parsedData.rol || 'inquilino';
      } catch (error) {
        console.error('Error parsing user data:', error);
        return 'inquilino';
      }
    }
    return 'inquilino';
  }

  // Método para guardar datos de usuario (llamar después del registro exitoso)
  setUserData(userData: any): void {
    localStorage.setItem('signupData', JSON.stringify(userData));
    console.log('Datos de usuario guardados:', userData);
    this.updateAuthState(); // Importante: actualizar el estado después de guardar
  }

  // Método para limpiar datos de usuario
  clearUserData(): void {
    localStorage.removeItem('signupData');
    console.log('Datos de usuario eliminados del localStorage');
    this.updateAuthState(); // Importante: actualizar el estado después de limpiar
  }

  // Método para obtener datos del usuario
  getUserData(): any {
    const userData = localStorage.getItem('signupData');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
      }
    }
    return null;
  }

  // Alias para getCurrentUser
  getCurrentUser(): any {
    return this.getUserData();
  }
}

// Alias para compatibilidad
export { Auth as AuthService };