import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Propiedad, PropiedadService } from '../../services/propiedad.service';
import Swal from 'sweetalert2';

interface PropiedadEditada extends Propiedad {
  // Permite que todas las propiedades sean editables
}

interface Mensaje {
  texto: string;
  tipo: 'success' | 'error' | 'info';
}

@Component({
  selector: 'app-gestion-propiedad-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-propiedad-detalle.html',
  styleUrl: './gestion-propiedad-detalle.css'
})
export class GestionPropiedadDetalleComponent implements OnInit {
  @Input() propiedadId!: number;
  @Output() volverEvent = new EventEmitter<void>();

  propiedad: Propiedad | null = null;
  // Mantendremos un objeto inicial vacío para evitar null en template y prevenir errores TS2531
  propiedadEditada: PropiedadEditada = this.crearPropiedadVacia();
  propiedadOriginal: Propiedad | null = null; // Para comparar cambios
  
  loading = true;
  mostrandoFormularioEdicion = false;
  hayCambiosDisponibilidad = false;
  mensaje: Mensaje | null = null;

  // Gestión de fotos
  subiendoFoto = false;
  fotosSeleccionadas: File[] = [];
  fotosPreview: { file: File; url: string }[] = [];

  constructor(
    private propiedadService: PropiedadService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🚀 Iniciando gestión detalle para propiedad ID:', this.propiedadId);
    this.cargarPropiedad();
  }

  async cargarPropiedad(): Promise<void> {
    try {
      this.loading = true;
      console.log('📡 Cargando propiedad ID:', this.propiedadId);
      
      const propiedad = await this.propiedadService.obtenerPorId(this.propiedadId);
      
      console.log('✅ Propiedad cargada:', propiedad);
      this.propiedad = propiedad;
      this.propiedadEditada = { ...propiedad };
      this.propiedadOriginal = { ...propiedad };
      
    } catch (error) {
      console.error('❌ Error cargando propiedad:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error al cargar',
        text: 'No se pudo cargar la información de la propiedad',
        confirmButtonColor: '#FF7F50'
      });
    } finally {
      this.loading = false;
    }
  }

  // ===== GESTIÓN DE DISPONIBILIDAD =====

  onCambiarDisponibilidad(): void {
    this.verificarCambiosDisponibilidad();
  }

  onCambiarFechaDisponibilidad(): void {
    this.verificarCambiosDisponibilidad();
  }

  onCambiarHabitaciones(): void {
    this.verificarCambiosDisponibilidad();
  }

  verificarCambiosDisponibilidad(): void {
    if (!this.propiedadOriginal || !this.propiedadEditada) return;

    this.hayCambiosDisponibilidad = 
      this.propiedadOriginal.disponible !== this.propiedadEditada.disponible ||
      this.propiedadOriginal.fecha_disponibilidad !== this.propiedadEditada.fecha_disponibilidad ||
      this.propiedadOriginal.habitaciones_disponibles !== this.propiedadEditada.habitaciones_disponibles;
  }

  async guardarCambiosDisponibilidad(): Promise<void> {
    if (!this.propiedadEditada) return;

    try {
      const cambiosDisponibilidad = {
        id: this.propiedadEditada.id,
        disponible: this.propiedadEditada.disponible,
        fecha_disponibilidad: this.propiedadEditada.fecha_disponibilidad,
        habitaciones_disponibles: this.propiedadEditada.habitaciones_disponibles
      };

      await this.propiedadService.actualizarDisponibilidad(cambiosDisponibilidad);
      
      // Actualizar los datos originales
      if (this.propiedadOriginal) {
        this.propiedadOriginal.disponible = this.propiedadEditada.disponible;
        this.propiedadOriginal.fecha_disponibilidad = this.propiedadEditada.fecha_disponibilidad;
        this.propiedadOriginal.habitaciones_disponibles = this.propiedadEditada.habitaciones_disponibles;
      }
      
      if (this.propiedad) {
        this.propiedad.disponible = this.propiedadEditada.disponible;
        this.propiedad.fecha_disponibilidad = this.propiedadEditada.fecha_disponibilidad;
        this.propiedad.habitaciones_disponibles = this.propiedadEditada.habitaciones_disponibles;
      }

      this.hayCambiosDisponibilidad = false;
      
      Swal.fire({
        icon: 'success',
        title: '¡Actualizado!',
        text: 'Disponibilidad actualizada correctamente',
        confirmButtonColor: '#FF7F50',
        timer: 2000,
        showConfirmButton: false
      });
      
    } catch (error) {
      console.error('Error actualizando disponibilidad:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo actualizar la disponibilidad',
        confirmButtonColor: '#FF7F50'
      });
    }
  }

  // ===== GESTIÓN DE INFORMACIÓN =====

  toggleEditarInformacion(): void {
    if (this.mostrandoFormularioEdicion) {
      // Cancelar edición - restaurar valores originales
      if (this.propiedadOriginal) {
        this.propiedadEditada = { ...this.propiedadOriginal };
      }
    }
    this.mostrandoFormularioEdicion = !this.mostrandoFormularioEdicion;
  }

  validarFormularioEdicion(): boolean {
    if (!this.propiedadEditada) return false;

    if (!this.propiedadEditada.titulo?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'El título es obligatorio',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }

    if (!this.propiedadEditada.descripcion?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'La descripción es obligatoria',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }

    if (!this.propiedadEditada.ciudad?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'La ciudad es obligatoria',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }

    if (!this.propiedadEditada.direccion?.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'La dirección es obligatoria',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }

    const precioNum = Number(this.propiedadEditada.precio_mensual);
    if (!this.propiedadEditada.precio_mensual || isNaN(precioNum) || precioNum <= 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Precio inválido',
        text: 'El precio debe ser mayor a 0',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }

    return true;
  }

  async guardarCambiosInformacion(): Promise<void> {
    if (!this.propiedadEditada) return;

    if (!this.validarFormularioEdicion()) {
      return;
    }

    try {
      const propiedadActualizada = await this.propiedadService.actualizar(this.propiedadEditada);
      
      this.propiedad = propiedadActualizada;
      this.propiedadOriginal = { ...propiedadActualizada };
      this.propiedadEditada = { ...propiedadActualizada };

      this.mostrandoFormularioEdicion = false;
      
      Swal.fire({
        icon: 'success',
        title: '¡Actualizado!',
        text: 'Información actualizada correctamente',
        confirmButtonColor: '#FF7F50',
        timer: 2000,
        showConfirmButton: false
      });
      
    } catch (error) {
      console.error('Error actualizando información:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo actualizar la información',
        confirmButtonColor: '#FF7F50'
      });
    }
  }

  // ===== GESTIÓN DE FOTOS =====

  onFotosSeleccionadas(event: any): void {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    this.fotosSeleccionadas = [];
    this.fotosPreview = [];

    for (let file of files) {
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'warning',
          title: 'Archivo muy grande',
          text: `La foto ${file.name} excede el tamaño máximo de 5MB`,
          confirmButtonColor: '#FF7F50'
        });
        continue;
      }

      if (!file.type.startsWith('image/')) {
        Swal.fire({
          icon: 'warning',
          title: 'Archivo inválido',
          text: `El archivo ${file.name} no es una imagen válida`,
          confirmButtonColor: '#FF7F50'
        });
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.fotosPreview.push({
          file: file,
          url: e.target.result
        });
      };
      reader.readAsDataURL(file);
      this.fotosSeleccionadas.push(file);
    }
  }

  async subirFotos(): Promise<void> {
    if (!this.propiedad || this.fotosSeleccionadas.length === 0) return;

    this.subiendoFoto = true;

    try {
      for (let foto of this.fotosSeleccionadas) {
        await this.propiedadService.subirFotoPropiedad(
          this.propiedad.id, 
          foto, 
          '',
          false
        ).toPromise();
      }

      Swal.fire({
        icon: 'success',
        title: '¡Fotos subidas!',
        text: `${this.fotosSeleccionadas.length} foto(s) subida(s) correctamente`,
        confirmButtonColor: '#FF7F50',
        timer: 2000,
        showConfirmButton: false
      });
      
      this.fotosSeleccionadas = [];
      this.fotosPreview = [];

      await this.cargarPropiedad();

    } catch (error) {
      console.error('Error subiendo fotos:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron subir las fotos',
        confirmButtonColor: '#FF7F50'
      });
    } finally {
      this.subiendoFoto = false;
    }
  }

  async eliminarFoto(foto: any): Promise<void> {
    if (!this.propiedad || !foto.id) return;

    const result = await Swal.fire({
      title: '¿Eliminar foto?',
      text: '¿Estás seguro de que deseas eliminar esta foto?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (!result.isConfirmed) return;

    try {
      await this.propiedadService.eliminarFotoPropiedad(this.propiedad.id, foto.id).toPromise();
      
      Swal.fire({
        icon: 'success',
        title: 'Eliminada',
        text: 'Foto eliminada correctamente',
        confirmButtonColor: '#FF7F50',
        timer: 2000,
        showConfirmButton: false
      });
      
      await this.cargarPropiedad();

    } catch (error) {
      console.error('Error eliminando foto:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo eliminar la foto',
        confirmButtonColor: '#FF7F50'
      });
    }
  }

  async marcarComoPrincipal(foto: any): Promise<void> {
    if (!this.propiedad || !foto.id) return;

    try {
      await this.propiedadService.marcarFotoComoPrincipal(this.propiedad.id, foto.id).toPromise();
      
      Swal.fire({
        icon: 'success',
        title: 'Foto principal',
        text: 'Foto marcada como principal',
        confirmButtonColor: '#FF7F50',
        timer: 2000,
        showConfirmButton: false
      });
      
      await this.cargarPropiedad();

    } catch (error) {
      console.error('Error marcando foto como principal:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo marcar como principal',
        confirmButtonColor: '#FF7F50'
      });
    }
  }

  cancelarSeleccionFotos(): void {
    this.fotosSeleccionadas = [];
    this.fotosPreview = [];
  }

  // ===== UTILIDADES =====

  volver(): void {
    this.volverEvent.emit();
  }

  private mostrarMensaje(texto: string, tipo: 'success' | 'error' | 'info'): void {
    this.mensaje = { texto, tipo };
    
    setTimeout(() => {
      this.mensaje = null;
    }, 5000);
  }

  // ===== MÉTODOS AUXILIARES PARA EL TEMPLATE =====

  get propiedadTitulo(): string {
    return this.propiedad?.titulo || 'Cargando...';
  }

  get propiedadDisponible(): boolean {
    return this.propiedad?.disponible || false;
  }

  // Crea un objeto propiedad vacío para evitar referencias nulas en el template antes de la carga real
  private crearPropiedadVacia(): PropiedadEditada {
    return {
      id: 0,
      arrendador: 0,
      titulo: '',
      descripcion: '',
      direccion: '',
      ciudad: '',
      latitud: null,
      longitud: null,
      precio_mensual: '0',
      habitaciones_disponibles: 0,
      tipo: 'cuarto',
      disponible: false,
      fecha_disponibilidad: null,
      fecha_creacion: '',
      fecha_actualizacion: '',
      amueblado: false,
      mascotas_permitidas: false,
      fumadores_permitidos: false,
      servicios: ''
    };
  }
}
