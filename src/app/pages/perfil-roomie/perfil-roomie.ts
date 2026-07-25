import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SignUpService, Usuario } from '../../services/SignUp.service';
import { Auth } from '../../services/auth';
import { PerfilService, UsuarioCompleto, Interes, Dealbreaker } from '../../services/perfil.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-perfil-roomie',
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil-roomie.html',
  styleUrl: './perfil-roomie.css'
})
export class PerfilRoomie implements OnInit {
  private signupService = inject(SignUpService);
  private authService = inject(Auth);
  private perfilService = inject(PerfilService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  // Modo de visualización
  esMiPerfil: boolean = true;
  roomieId: number | null = null;
  
  // Datos del usuario completo
  usuarioCompleto: UsuarioCompleto | null = null;
  edad: number = 0;
  
  // Para subir foto
  selectedFile: File | null = null;
  subiendoFoto: boolean = false;
  
  // Intereses del backend
  intereses: Interes[] = [];
  nuevoInteres: string = '';
  cargandoIntereses: boolean = false;
  
  // Dealbreakers del backend
  dealbreakers: Dealbreaker[] = [];
  nuevoDealbreaker: string = '';
  cargandoDealbreakers: boolean = false;
  
  // Formulario de perfil extendido
  perfilForm: any = {
    presupuesto_min: null,
    presupuesto_max: null,
    zona_preferida: '',
    fumador: false,
    mascotas: false,
    horario_trabajo: '',
    nivel_limpieza: '',
    nivel_ruido: '',
    sociabilidad: '',
    visitas_frecuentes: false,
    biografia: '',
    buscando_desde: null
  };
  guardandoPerfil: boolean = false;
  
  ngOnInit() {
    // Verificar si viene un ID en la ruta
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.roomieId = +id;
        this.esMiPerfil = false;
        this.cargarPerfilDeOtroUsuario(this.roomieId);
      } else {
        this.esMiPerfil = true;
        this.cargarPerfilCompleto();
      }
    });
  }
  
  cargarPerfilDeOtroUsuario(userId: number) {
    this.perfilService.getPerfilById(userId).subscribe({
      next: (data) => {
        console.log('Perfil de otro usuario cargado:', data);
        this.usuarioCompleto = data;
        this.edad = data.edad;
        
        // Cargar intereses y dealbreakers desde el perfil
        if (data.perfil_roomie) {
          this.intereses = data.perfil_roomie.intereses || [];
          this.dealbreakers = data.perfil_roomie.dealbreakers || [];
          
          // Cargar datos del perfil extendido (solo lectura)
          this.perfilForm = {
            presupuesto_min: data.perfil_roomie.presupuesto_min,
            presupuesto_max: data.perfil_roomie.presupuesto_max,
            zona_preferida: data.perfil_roomie.zona_preferida || '',
            fumador: data.perfil_roomie.fumador,
            mascotas: data.perfil_roomie.mascotas,
            horario_trabajo: data.perfil_roomie.horario_trabajo || '',
            nivel_limpieza: data.perfil_roomie.nivel_limpieza || '',
            nivel_ruido: data.perfil_roomie.nivel_ruido || '',
            sociabilidad: data.perfil_roomie.sociabilidad || '',
            visitas_frecuentes: data.perfil_roomie.visitas_frecuentes,
            biografia: data.perfil_roomie.biografia || '',
            buscando_desde: data.perfil_roomie.buscando_desde
          };
        }
        
        // No cargar reviews aquí, se manejan en la página dedicada
      },
      error: (error) => {
        console.error('Error al cargar perfil de otro usuario:', error);
      }
    });
  }
  
  cargarPerfilCompleto() {
    this.perfilService.getPerfilCompleto().subscribe({
      next: (data) => {
        console.log('Perfil completo cargado:', data);
        this.usuarioCompleto = data;
        this.edad = data.edad;
        
        // Cargar intereses y dealbreakers desde el perfil
        if (data.perfil_roomie) {
          this.intereses = data.perfil_roomie.intereses || [];
          this.dealbreakers = data.perfil_roomie.dealbreakers || [];
          
          // Cargar datos del perfil extendido en el formulario
          this.perfilForm = {
            presupuesto_min: data.perfil_roomie.presupuesto_min,
            presupuesto_max: data.perfil_roomie.presupuesto_max,
            zona_preferida: data.perfil_roomie.zona_preferida || '',
            fumador: data.perfil_roomie.fumador,
            mascotas: data.perfil_roomie.mascotas,
            horario_trabajo: data.perfil_roomie.horario_trabajo || '',
            nivel_limpieza: data.perfil_roomie.nivel_limpieza || '',
            nivel_ruido: data.perfil_roomie.nivel_ruido || '',
            sociabilidad: data.perfil_roomie.sociabilidad || '',
            visitas_frecuentes: data.perfil_roomie.visitas_frecuentes,
            biografia: data.perfil_roomie.biografia || '',
            buscando_desde: data.perfil_roomie.buscando_desde || null
          };
        }
      },
      error: (error) => {
        console.error('Error al cargar perfil completo:', error);
        if (error.status === 401) {
          alert('Por favor inicia sesión para ver tu perfil');
          window.location.href = '/login';
          return;
        }
        // Fallback: cargar desde localStorage
        const userData = this.authService.getUserData();
        if (userData) {
          this.usuarioCompleto = {
            nombre: userData.nombre,
            apellido: userData.apellido,
            email: userData.email,
            telefono: userData.telefono,
            foto_principal: null,
            edad: this.calcularEdad(userData.fecha_nacimiento),
            ocupacion: userData.ocupacion || null,
            perfil_roomie: null
          } as UsuarioCompleto;
          this.edad = this.calcularEdad(userData.fecha_nacimiento);
        } else {
          alert('No se pudo cargar el perfil. Por favor inicia sesión.');
          window.location.href = '/login';
        }
      }
    });
  }
  
  calcularEdad(fechaNacimiento: string): number {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  }
  
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }
  
  subirFoto() {
    if (!this.selectedFile) {
      Swal.fire({
        icon: 'warning',
        title: 'Foto no seleccionada',
        text: 'Por favor selecciona una foto primero',
        confirmButtonColor: '#FF7F50'
      });
      return;
    }
    
    this.subiendoFoto = true;
    this.signupService.SubirFoto(this.selectedFile, 'Foto de perfil', true).subscribe({
      next: (response) => {
        console.log('Foto subida:', response);
        Swal.fire({
          icon: 'success',
          title: '¡Foto subida!',
          text: 'Tu foto de perfil ha sido actualizada exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000
        });
        this.selectedFile = null;
        this.subiendoFoto = false;
        this.cargarPerfilCompleto();
      },
      error: (error) => {
        console.error('Error al subir foto:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error al subir foto',
          text: 'Hubo un problema al subir tu foto. Intenta nuevamente.',
          confirmButtonColor: '#FF7F50'
        });
        this.subiendoFoto = false;
      }
    });
  }
  
  // ==================== INTERESES ====================
  
  agregarInteres() {
    if (!this.nuevoInteres.trim()) {
      return;
    }
    
    this.cargandoIntereses = true;
    this.perfilService.agregarIntereses([this.nuevoInteres.trim()]).subscribe({
      next: (nuevosIntereses) => {
        console.log('Intereses agregados:', nuevosIntereses);
        this.intereses.push(...nuevosIntereses);
        this.nuevoInteres = '';
        this.cargandoIntereses = false;
        Swal.fire({
          icon: 'success',
          title: 'Interés agregado',
          text: 'Se ha agregado el interés exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (error) => {
        console.error('Error al agregar interés:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al agregar interés. Asegúrate de estar logueado como inquilino.',
          confirmButtonColor: '#FF7F50'
        });
        this.cargandoIntereses = false;
      }
    });
  }
  
  eliminarInteres(interes: Interes) {
    Swal.fire({
      title: '¿Eliminar interés?',
      text: `¿Estás seguro de eliminar "${interes.nombre}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.perfilService.eliminarInteres(interes.id).subscribe({
          next: () => {
            console.log('Interés eliminado');
            this.intereses = this.intereses.filter(i => i.id !== interes.id);
            Swal.fire({
              icon: 'success',
              title: 'Eliminado',
              text: 'El interés ha sido eliminado',
              confirmButtonColor: '#FF7F50',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (error) => {
            console.error('Error al eliminar interés:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'No se pudo eliminar el interés',
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }
  
  // ==================== DEALBREAKERS ====================
  
  agregarDealbreaker() {
    if (!this.nuevoDealbreaker.trim()) {
      return;
    }
    
    this.cargandoDealbreakers = true;
    this.perfilService.agregarDealbreakers([this.nuevoDealbreaker.trim()]).subscribe({
      next: (nuevosDealbreakers) => {
        console.log('Dealbreakers agregados:', nuevosDealbreakers);
        this.dealbreakers.push(...nuevosDealbreakers);
        this.nuevoDealbreaker = '';
        this.cargandoDealbreakers = false;
        Swal.fire({
          icon: 'success',
          title: 'Dealbreaker agregado',
          text: 'Se ha agregado el dealbreaker exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (error) => {
        console.error('Error al agregar dealbreaker:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al agregar dealbreaker. Asegúrate de estar logueado como inquilino.',
          confirmButtonColor: '#FF7F50'
        });
        this.cargandoDealbreakers = false;
      }
    });
  }
  
  eliminarDealbreaker(dealbreaker: Dealbreaker) {
    Swal.fire({
      title: '¿Eliminar dealbreaker?',
      text: `¿Estás seguro de eliminar "${dealbreaker.nombre}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.perfilService.eliminarDealbreaker(dealbreaker.id).subscribe({
          next: () => {
            console.log('Dealbreaker eliminado');
            this.dealbreakers = this.dealbreakers.filter(d => d.id !== dealbreaker.id);
            Swal.fire({
              icon: 'success',
              title: 'Eliminado',
              text: 'El dealbreaker ha sido eliminado',
              confirmButtonColor: '#FF7F50',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (error) => {
            console.error('Error al eliminar dealbreaker:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'No se pudo eliminar el dealbreaker',
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }
  
  // ==================== PERFIL EXTENDIDO ====================
  
  guardarPerfilExtendido() {
    this.guardandoPerfil = true;
    
    // Preparar los datos para enviar
    const datosActualizar: any = {
      presupuesto_min: this.perfilForm.presupuesto_min,
      presupuesto_max: this.perfilForm.presupuesto_max,
      zona_preferida: this.perfilForm.zona_preferida,
      fumador: this.perfilForm.fumador,
      mascotas: this.perfilForm.mascotas,
      horario_trabajo: this.perfilForm.horario_trabajo,
      nivel_limpieza: this.perfilForm.nivel_limpieza,
      nivel_ruido: this.perfilForm.nivel_ruido,
      sociabilidad: this.perfilForm.sociabilidad,
      visitas_frecuentes: this.perfilForm.visitas_frecuentes,
      biografia: this.perfilForm.biografia,
      buscando_desde: this.perfilForm.buscando_desde
    };
    
    console.log('Guardando perfil extendido:', datosActualizar);
    
    this.perfilService.actualizarPerfilRoomie(datosActualizar).subscribe({
      next: (perfilActualizado) => {
        console.log('Perfil actualizado:', perfilActualizado);
        Swal.fire({
          icon: 'success',
          title: '¡Perfil actualizado!',
          text: 'Tu perfil ha sido actualizado exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000
        });
        this.guardandoPerfil = false;
        this.cargarPerfilCompleto();
      },
      error: (error) => {
        console.error('Error al actualizar perfil:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al actualizar perfil. Asegúrate de estar logueado como inquilino.',
          confirmButtonColor: '#FF7F50'
        });
        this.guardandoPerfil = false;
      }
    });
  }
  
  guardarCambios() {
    Swal.fire({
      icon: 'info',
      title: 'Información',
      text: 'Los intereses y dealbreakers se guardan automáticamente al agregarlos o eliminarlos.',
      confirmButtonColor: '#FF7F50'
    });
  }

  irAMisSolicitudes(): void {
    this.router.navigate(['/mis-solicitudes']);
  }

  irAHacerReview(): void {
    this.router.navigate(['/hacer-review']);
  }

  irAMisReviews(): void {
    this.router.navigate(['/reviews']);
  }
}
