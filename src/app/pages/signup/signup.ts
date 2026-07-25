import { Component, inject } from '@angular/core';
import { Router, RouterModule} from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { SignUpService } from '../../services/SignUp.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-signup',
  imports: [FormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  private router = inject(Router);
  private authService = inject(Auth);
  private signupService = inject(SignUpService);

  nombre: string = '';
  username: string = '';
  email: string = '';
  password: string = '';
  apellido: string = '';
  telefono: string = '';
  fecha_nacimiento: string = '';
  confirmPassword: string = '';
  ocupacion: string = '';
  isArrendador: boolean = false;
  isLoading: boolean = false;

  onSubmit() {
    // Validación de campos vacíos
    if (!this.nombre || !this.apellido || !this.username || !this.email || 
        !this.password || !this.confirmPassword || !this.fecha_nacimiento || 
        !this.telefono || !this.ocupacion) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor completa todos los campos del formulario',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de nombre y apellido (solo letras)
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nameRegex.test(this.nombre)) {
      Swal.fire({
        icon: 'error',
        title: 'Nombre inválido',
        text: 'El nombre solo debe contener letras',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    if (!nameRegex.test(this.apellido)) {
      Swal.fire({
        icon: 'error',
        title: 'Apellido inválido',
        text: 'El apellido solo debe contener letras',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de username (mínimo 3 caracteres, sin espacios)
    if (this.username.length < 3) {
      Swal.fire({
        icon: 'error',
        title: 'Usuario inválido',
        text: 'El nombre de usuario debe tener al menos 3 caracteres',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    if (this.username.includes(' ')) {
      Swal.fire({
        icon: 'error',
        title: 'Usuario inválido',
        text: 'El nombre de usuario no puede contener espacios',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      Swal.fire({
        icon: 'error',
        title: 'Email inválido',
        text: 'Por favor ingresa un email válido',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de teléfono (10 dígitos)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(this.telefono)) {
      Swal.fire({
        icon: 'error',
        title: 'Teléfono inválido',
        text: 'El teléfono debe contener exactamente 10 dígitos',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de edad (mayor de 18 años)
    const birthDate = new Date(this.fecha_nacimiento);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      Swal.fire({
        icon: 'error',
        title: 'Edad insuficiente',
        text: 'Debes ser mayor de 18 años para registrarte',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de contraseña (mínimo 6 caracteres)
    if (this.password.length < 6) {
      Swal.fire({
        icon: 'error',
        title: 'Contraseña débil',
        text: 'La contraseña debe tener al menos 6 caracteres',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Validación de confirmación de contraseña
    if (this.password !== this.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Contraseñas no coinciden',
        text: 'La contraseña y su confirmación deben ser iguales',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#FF7F50',
        background: '#fff5f0'
      });
      return;
    }

    // Mostrar loading
    this.isLoading = true;
    Swal.fire({
      title: 'Creando tu cuenta...',
      html: 'Por favor espera un momento',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      },
      background: '#fff5f0'
    });

    // Crear objeto de datos para el backend
    const userData = {
      username: this.username.trim(),
      email: this.email.trim().toLowerCase(),
      password: this.password,
      nombre: this.nombre.trim(),
      apellido: this.apellido.trim(),
      fecha_nacimiento: this.fecha_nacimiento,
      telefono: this.telefono.trim(),
      ocupacion: this.ocupacion.trim(),
      rol: this.isArrendador ? 'arrendador' : 'inquilino'
    };

    console.log('Enviando registro al backend:', userData);

    // Llamar al backend
    this.signupService.SignUp(userData).subscribe({
      next: (response) => {
        console.log('Registro exitoso:', response);
        
        // Guardar token y datos del usuario
        const dataToSave = {
          ...response.user,
          token: response.token
        };
        
        this.authService.setUserData(dataToSave);
        
        // Mostrar éxito
        Swal.fire({
          icon: 'success',
          title: '¡Cuenta creada exitosamente!',
          text: `Bienvenido ${this.nombre} a MyRoomie`,
          timer: 2000,
          showConfirmButton: false,
          background: '#fff5f0'
        }).then(() => {
          this.isLoading = false;
          this.resetForm();
          this.router.navigate(['/home']);
        });
      },
      error: (error) => {
        console.error('Error en registro:', error);
        this.isLoading = false;
        
        let errorMessage = 'Ocurrió un error al crear tu cuenta';
        let errorDetails = [];
        
        if (error.status === 0) {
          errorMessage = 'No se pudo conectar con el servidor';
          errorDetails.push('Verifica tu conexión a internet');
        } else if (error.error) {
          // Procesar errores del backend
          if (typeof error.error === 'object') {
            for (let field in error.error) {
              if (Array.isArray(error.error[field])) {
                errorDetails.push(...error.error[field]);
              } else if (typeof error.error[field] === 'string') {
                errorDetails.push(error.error[field]);
              }
            }
          } else if (typeof error.error === 'string') {
            errorDetails.push(error.error);
          }
        }
        
        Swal.fire({
          icon: 'error',
          title: errorMessage,
          html: errorDetails.length > 0 
            ? `<ul style="text-align: left; padding-left: 20px;">
                ${errorDetails.map(err => `<li>${err}</li>`).join('')}
               </ul>`
            : 'Por favor, verifica los datos e intenta nuevamente',
          confirmButtonText: 'Reintentar',
          confirmButtonColor: '#FF5B4B',
          background: '#fff5f0'
        });
      }
    });
  }

  // Método para limpiar los campos del formulario
  private resetForm() {
    this.nombre = '';
    this.username = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.apellido = '';
    this.telefono = '';
    this.fecha_nacimiento = '';
    this.ocupacion = '';
    this.isArrendador = false;
  }

  // Método para obtener la fecha máxima (18 años atrás)
  getMaxDate(): string {
    const today = new Date();
    const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    return maxDate.toISOString().split('T')[0];
  }
}