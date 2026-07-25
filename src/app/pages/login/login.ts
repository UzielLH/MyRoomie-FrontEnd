import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { SignUpService } from '../../services/SignUp.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private authService = inject(Auth);
  private signupService = inject(SignUpService);

  username: string = '';
  password: string = '';
  isLoading: boolean = false;

  onSubmit() {
    // Validación de campos vacíos
    if (!this.username || !this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor ingresa tu usuario y contraseña',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0',
        customClass: {
          popup: 'swal-custom-popup',
          title: 'swal-custom-title',
          confirmButton: 'swal-custom-button'
        }
      });
      return;
    }

    // Validación de longitud mínima
    if (this.username.length < 3) {
      Swal.fire({
        icon: 'error',
        title: 'Usuario inválido',
        text: 'El usuario debe tener al menos 3 caracteres',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    if (this.password.length < 4) {
      Swal.fire({
        icon: 'error',
        title: 'Contraseña inválida',
        text: 'La contraseña debe tener al menos 4 caracteres',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Mostrar loading
    this.isLoading = true;
    Swal.fire({
      title: 'Iniciando sesión...',
      html: 'Por favor espera un momento',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      },
      background: '#fff5f0',
      customClass: {
        popup: 'swal-custom-popup'
      }
    });

    const credentials = {
      username: this.username.trim(),
      password: this.password
    };

    this.signupService.login(credentials).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response);
        
        // Guardar token y datos del usuario
        const dataToSave = {
          ...response.user,
          token: response.token
        };
        
        this.authService.setUserData(dataToSave);
        
        // Cerrar loading y mostrar éxito
        Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: `Hola ${response.user.username || 'Usuario'}`,
          timer: 1500,
          showConfirmButton: false,
          background: '#fff5f0',
          customClass: {
            popup: 'swal-custom-popup'
          }
        }).then(() => {
          this.isLoading = false;
          this.router.navigate(['/home']);
        });
      },
      error: (error) => {
        console.error('Error en login:', error);
        this.isLoading = false;
        
        let errorMessage = 'Usuario o contraseña incorrectos';
        
        if (error.status === 0) {
          errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet.';
        } else if (error.status === 404) {
          errorMessage = 'Usuario no encontrado';
        } else if (error.status === 401) {
          errorMessage = 'Credenciales incorrectas';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }
        
        Swal.fire({
          icon: 'error',
          title: 'Error al iniciar sesión',
          text: errorMessage,
          confirmButtonText: 'Reintentar',
          confirmButtonColor: '#FF5B4B',
          background: '#fff5f0',
          customClass: {
            popup: 'swal-custom-popup',
            title: 'swal-custom-title',
            confirmButton: 'swal-custom-button'
          }
        });
      }
    });
  }
}