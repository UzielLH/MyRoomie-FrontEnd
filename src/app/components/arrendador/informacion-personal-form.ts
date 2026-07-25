import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioCompleto } from '../../services/perfil.service';
import { FotoUsuarioService, FotoUsuario } from '../../services/foto-usuario.service';
import { SignUpService } from '../../services/SignUp.service';
import Swal from 'sweetalert2';

export interface DatosPersonales {
  nombre: string;
  apellido: string;
  telefono: string;
  ocupacion: string;
  descripcion: string;
  fecha_nacimiento?: string;
}

@Component({
  selector: 'app-informacion-personal-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './informacion-personal-form.html',
  styleUrl: './informacion-personal-form.css'
})
export class InformacionPersonalForm implements OnInit {
  @Input() usuario: UsuarioCompleto | null = null;
  @Output() guardar = new EventEmitter<DatosPersonales>();
  @Output() cancelar = new EventEmitter<void>();

  guardando = false;
  
  // Datos del formulario
  datosPersonales: DatosPersonales = {
    nombre: '',
    apellido: '',
    telefono: '',
    ocupacion: '',
    descripcion: '',
    fecha_nacimiento: ''
  };

  // Variables para las fotos
  fotoPrincipal: FotoUsuario | null = null;
  fotosAdicionales: FotoUsuario[] = [];
  fotoSeleccionada: { file: File; preview: string } | null = null;
  subiendoFoto = false;
  procesandoFoto = false;
  isDragOver = false;
  mensajeFoto = '';
  tipoMensajeFoto = '';

  constructor(private fotoUsuarioService: FotoUsuarioService, private signUpService: SignUpService) {}

  ngOnInit(): void {
    if (this.usuario) {
      this.cargarDatos();
      this.cargarFotos();
    }
  }

  cargarDatos(): void {
    this.datosPersonales = {
      nombre: this.usuario!.nombre || '',
      apellido: this.usuario!.apellido || '',
      telefono: this.usuario!.telefono || '',
      ocupacion: this.usuario!.ocupacion || '',
      descripcion: this.usuario!.descripcion || '',
      fecha_nacimiento: this.usuario!.fecha_nacimiento || ''
    };
  }

  // ==================== GESTIÓN DE FOTOS ====================

  cargarFotos(): void {
    this.fotoUsuarioService.obtenerMisFotos().subscribe({
      next: (response) => {
        const fotos = response.fotos || [];
        this.fotoPrincipal = fotos.find(foto => foto.principal) || null;
        this.fotosAdicionales = fotos.filter(foto => !foto.principal);
      },
      error: (error) => {
        console.error('Error al cargar fotos:', error);
        this.mostrarMensaje('Error al cargar las fotos', 'alert-error');
      }
    });
  }

  onFotoSeleccionada(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.procesarArchivoSeleccionado(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.procesarArchivoSeleccionado(files[0]);
    }
  }

  procesarArchivoSeleccionado(file: File): void {
    // Validar archivo
    const validacion = this.fotoUsuarioService.validarArchivo(file);
    if (!validacion.isValid) {
      Swal.fire({
        icon: 'error',
        title: 'Archivo inválido',
        text: validacion.error,
        confirmButtonColor: '#FF7F50'
      });
      return;
    }

    this.procesandoFoto = true;
    
    // Generar vista previa
    this.fotoUsuarioService.generarVistaPrevia(file).then(preview => {
      this.fotoSeleccionada = { file, preview };
      this.procesandoFoto = false;
    }).catch(error => {
      console.error('Error al generar vista previa:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al procesar la imagen',
        confirmButtonColor: '#FF7F50'
      });
      this.procesandoFoto = false;
    });
  }

  subirFoto(): void {
    if (!this.fotoSeleccionada) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin archivo',
        text: 'No hay foto seleccionada',
        confirmButtonColor: '#FF7F50'
      });
      return;
    }

    this.subiendoFoto = true;
    
    // Usar SignUpService que funciona en perfil-roomie
    this.signUpService.SubirFoto(this.fotoSeleccionada.file, 'Foto de perfil', true).subscribe({
      next: (response) => {
        console.log('Foto subida exitosamente con SignUpService:', response);
        Swal.fire({
          icon: 'success',
          title: '¡Foto subida!',
          text: 'Tu foto de perfil ha sido actualizada exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        this.fotoSeleccionada = null;
        this.subiendoFoto = false;
        this.cargarFotos();
      },
      error: (error) => {
        console.error('Error completo al subir foto:', error);
        
        // Si falla con SignUpService, intentar con FotoUsuarioService
        console.log('Intentando con FotoUsuarioService...');
        this.fotoUsuarioService.subirFoto(this.fotoSeleccionada!.file, 'Foto de perfil', true).subscribe({
          next: (response) => {
            console.log('Foto subida exitosamente con FotoUsuarioService:', response);
            Swal.fire({
              icon: 'success',
              title: '¡Foto subida!',
              text: 'Tu foto de perfil ha sido actualizada exitosamente',
              confirmButtonColor: '#FF7F50',
              timer: 2000,
              showConfirmButton: false
            });
            this.fotoSeleccionada = null;
            this.subiendoFoto = false;
            this.cargarFotos();
          },
          error: (error2) => {
            console.error('Error también con FotoUsuarioService:', error2);
            Swal.fire({
              icon: 'error',
              title: 'Error al subir',
              text: 'No se pudo subir la foto. Por favor, intenta nuevamente.',
              confirmButtonColor: '#FF7F50'
            });
            this.subiendoFoto = false;
          }
        });
      }
    });
  }

  cancelarFoto(): void {
    this.fotoSeleccionada = null;
  }

  marcarComoPrincipal(fotoId: number): void {
    this.fotoUsuarioService.marcarComoPrincipal(fotoId).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Foto principal',
          text: 'Foto marcada como principal',
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        this.cargarFotos();
      },
      error: (error) => {
        console.error('Error al marcar como principal:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al marcar como principal',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  eliminarFoto(fotoId: number): void {
    Swal.fire({
      title: '¿Eliminar foto?',
      text: '¿Estás seguro de que quieres eliminar esta foto?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.fotoUsuarioService.eliminarFoto(fotoId).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Eliminada',
              text: 'Foto eliminada exitosamente',
              confirmButtonColor: '#FF7F50',
              timer: 2000,
              showConfirmButton: false
            });
            this.cargarFotos();
          },
          error: (error) => {
            console.error('Error al eliminar foto:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error al eliminar la foto',
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }

  mostrarMensaje(mensaje: string, tipo: string): void {
    this.mensajeFoto = mensaje;
    this.tipoMensajeFoto = tipo;
    
    // Limpiar mensaje después de 5 segundos
    setTimeout(() => {
      this.mensajeFoto = '';
      this.tipoMensajeFoto = '';
    }, 5000);
  }

  // ==================== FORMULARIO ORIGINAL ====================

  onSubmit(): void {
    if (this.validarFormulario()) {
      this.guardar.emit(this.datosPersonales);
    }
  }

  validarFormulario(): boolean {
    if (!this.datosPersonales.nombre || !this.datosPersonales.apellido) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Nombre y apellido son obligatorios',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }
    return true;
  }

  onCancelar(): void {
    this.cancelar.emit();
  }
}
