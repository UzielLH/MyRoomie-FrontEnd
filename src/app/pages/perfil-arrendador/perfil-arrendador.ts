import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ReviewService, Review } from '../../services/review.service';
import { PropiedadService, Propiedad } from '../../services/propiedad.service';
import { PerfilService, UsuarioCompleto, PerfilArrendador as PerfilArrendadorData } from '../../services/perfil.service';
import { FotoUsuarioService } from '../../services/foto-usuario.service';
import Swal from 'sweetalert2';

// Importar componentes modulares
import { InformacionPersonalForm, DatosPersonales } from '../../components/arrendador/informacion-personal-form';
import { PerfilArrendadorFormComponent } from '../../components/arrendador/perfil-arrendador-form';
import { GestionPropiedadesComponent, NuevaPropiedad } from '../../components/arrendador/gestion-propiedades';
import { GestionPropiedadDetalleComponent } from '../../components/arrendador/gestion-propiedad-detalle';
import { PanelGestionArrendadorComponent } from '../../components/solicitud-renta/panel-gestion-arrendador/panel-gestion-arrendador.component';

@Component({
  selector: 'app-perfil-arrendador',
  standalone: true,
  imports: [
    CommonModule, 
    InformacionPersonalForm,
    PerfilArrendadorFormComponent,
    GestionPropiedadesComponent,
    GestionPropiedadDetalleComponent,
    PanelGestionArrendadorComponent
  ],
  templateUrl: './perfil-arrendador.html',
  styleUrl: './perfil-arrendador.css'
})
export class PerfilArrendador implements OnInit {
  public Math = Math;
  
  // Datos del arrendador
  arrendador: UsuarioCompleto | null = null;
  perfilArrendador: PerfilArrendadorData | null = null;
  cargandoPerfil = true;

  // Propiedades
  misPropiedades: Propiedad[] = [];
  cargandoPropiedades = false;
  propiedadSeleccionadaId: number = 0;

  // Control de secciones visibles
  seccionActiva: 'perfil' | 'personal' | 'arrendador' | 'propiedades' | 'gestion-detalle' | 'solicitudes' = 'perfil';

  // Para subir foto
  selectedFile: File | null = null;
  subiendoFoto: boolean = false;

  // Modo de visualización
  esMiPerfil: boolean = true;
  usernameParam: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private reviewService: ReviewService,
    private propiedadService: PropiedadService,
    private perfilService: PerfilService,
    private fotoUsuarioService: FotoUsuarioService
  ) {}

  ngOnInit(): void {
    // Verificar si viene un username en la ruta
    this.route.params.subscribe(params => {
      const username = params['username'];
      if (username) {
        this.usernameParam = username;
        this.esMiPerfil = false;
        this.cargarPerfilDeOtroUsuario(username);
      } else {
        this.esMiPerfil = true;
        this.cargarPerfil();
      }
    });
  }

  cargarPerfilDeOtroUsuario(username: string): void {
    this.cargandoPerfil = true;
    this.perfilService.getPerfilByUsername(username).subscribe({
      next: (usuario: UsuarioCompleto) => {
        console.log('Perfil de otro arrendador cargado:', usuario);
        this.arrendador = usuario;
        this.perfilArrendador = usuario.perfil_arrendador;
        this.cargandoPerfil = false;
      },
      error: (error: any) => {
        console.error('Error al cargar perfil de otro arrendador:', error);
        this.cargandoPerfil = false;
      }
    });
  }

  cargarPerfil(): void {
    this.cargandoPerfil = true;
    this.perfilService.getPerfilCompleto().subscribe({
      next: (usuario) => {
        this.arrendador = usuario;
        this.perfilArrendador = usuario.perfil_arrendador;
        this.cargandoPerfil = false;
        this.cargarMisPropiedades();
      },
      error: (error) => {
        console.error('Error al cargar perfil:', error);
        this.cargandoPerfil = false;
      }
    });
  }



  cargarMisPropiedades(): void {
    this.cargandoPropiedades = true;
    this.propiedadService.getMisPropiedades().subscribe({
      next: (propiedades) => {
        this.misPropiedades = propiedades;
        this.cargandoPropiedades = false;
      },
      error: (error) => {
        console.error('Error al cargar propiedades:', error);
        this.cargandoPropiedades = false;
      }
    });
  }

  // Navegación entre secciones
  mostrarSeccion(seccion: 'perfil' | 'personal' | 'arrendador' | 'propiedades' | 'gestion-detalle' | 'solicitudes'): void {
    this.seccionActiva = seccion;
  }

  // Handlers para Información Personal
  guardarDatosPersonales(datos: DatosPersonales): void {
    this.perfilService.actualizarDatosBasicos(datos).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: '¡Actualizado!',
          text: 'Información personal actualizada exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        this.cargarPerfil();
        this.mostrarSeccion('perfil');
      },
      error: (error) => {
        console.error('Error al guardar datos personales:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al guardar la información personal',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  // Handlers para Perfil Arrendador
  guardarPerfilArrendador(perfil: Partial<PerfilArrendadorData>): void {
    this.perfilService.actualizarPerfilArrendador(perfil).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: '¡Actualizado!',
          text: 'Perfil de arrendador actualizado exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        this.cargarPerfil();
        this.mostrarSeccion('perfil');
      },
      error: (error) => {
        console.error('Error al guardar perfil arrendador:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al guardar el perfil de arrendador',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  // Handlers para Propiedades
  publicarPropiedad(data: { propiedad: NuevaPropiedad; fotos: File[] }): void {
    const formData = new FormData();
    
    formData.append('titulo', data.propiedad.titulo);
    formData.append('descripcion', data.propiedad.descripcion);
    formData.append('direccion', data.propiedad.direccion);
    formData.append('ciudad', data.propiedad.ciudad);
    formData.append('precio_mensual', data.propiedad.precio_mensual.toString());
    formData.append('habitaciones_disponibles', data.propiedad.habitaciones_disponibles.toString());
    formData.append('tipo', data.propiedad.tipo);
    formData.append('amueblado', data.propiedad.amueblado.toString());
    formData.append('mascotas_permitidas', data.propiedad.mascotas_permitidas.toString());
    formData.append('fumadores_permitidos', data.propiedad.fumadores_permitidos.toString());
    formData.append('servicios', data.propiedad.servicios || '');
    formData.append('disponible', 'true');

    if (data.propiedad.latitud !== null && data.propiedad.latitud !== undefined) {
      formData.append('latitud', data.propiedad.latitud.toFixed(6));
    }
    if (data.propiedad.longitud !== null && data.propiedad.longitud !== undefined) {
      formData.append('longitud', data.propiedad.longitud.toFixed(6));
    }

    if (data.propiedad.fecha_disponibilidad) {
      formData.append('fecha_disponibilidad', data.propiedad.fecha_disponibilidad);
    }

    this.propiedadService.crearPropiedad(formData as any).subscribe({
      next: (propiedadCreada) => {
        if (!propiedadCreada || !propiedadCreada.id) {
          Swal.fire({
            icon: 'warning',
            title: 'Propiedad creada',
            text: 'Propiedad creada pero no se pudo obtener el ID. Por favor recarga la página.',
            confirmButtonColor: '#FF7F50'
          });
          this.cargarMisPropiedades();
          return;
        }
        
        if (data.fotos.length > 0) {
          this.subirFotosPropiedad(propiedadCreada.id, data.fotos);
        } else {
          Swal.fire({
            icon: 'success',
            title: '¡Propiedad publicada!',
            text: 'La propiedad ha sido publicada exitosamente',
            confirmButtonColor: '#FF7F50',
            timer: 2000,
            showConfirmButton: false
          });
          this.cargarMisPropiedades();
        }
      },
      error: (error: any) => {
        console.error('Error al publicar propiedad:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error al publicar',
          text: `Error al publicar la propiedad: ${error.error?.detail || error.message || 'Error desconocido'}`,
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  private subirFotosPropiedad(propiedadId: number, fotos: File[]): void {
    let fotosSubidas = 0;
    const totalFotos = fotos.length;

    fotos.forEach((foto, index) => {
      const esPrincipal = index === 0;
      this.propiedadService.subirFotoPropiedad(propiedadId, foto, '', esPrincipal).subscribe({
        next: () => {
          fotosSubidas++;
          if (fotosSubidas === totalFotos) {
            Swal.fire({
              icon: 'success',
              title: '¡Propiedad publicada!',
              text: 'Propiedad publicada exitosamente con todas las fotos',
              confirmButtonColor: '#FF7F50',
              timer: 2000,
              showConfirmButton: false
            });
            this.cargarMisPropiedades();
          }
        },
        error: (error: any) => {
          console.error('Error al subir foto:', error);
          fotosSubidas++;
          if (fotosSubidas === totalFotos) {
            Swal.fire({
              icon: 'warning',
              title: 'Propiedad publicada',
              text: 'Propiedad publicada, pero algunas fotos no se pudieron subir',
              confirmButtonColor: '#FF7F50'
            });
            this.cargarMisPropiedades();
          }
        }
      });
    });
  }

  eliminarPropiedad(id: number): void {
    Swal.fire({
      title: '¿Eliminar propiedad?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.propiedadService.eliminarPropiedad(id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Eliminada',
              text: 'Propiedad eliminada exitosamente',
              confirmButtonColor: '#FF7F50',
              timer: 2000,
              showConfirmButton: false
            });
            this.cargarMisPropiedades();
          },
          error: (error) => {
            console.error('Error al eliminar propiedad:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Error al eliminar la propiedad',
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }

  gestionarPropiedad(id: number): void {
    console.log('🔧 Gestionando propiedad con ID:', id);
    this.propiedadSeleccionadaId = id;
    this.seccionActiva = 'gestion-detalle';
    console.log('✅ Sección cambiada a:', this.seccionActiva);
  }

  toggleDisponibilidadPropiedad(propiedad: Propiedad): void {
    const estadoAnterior = propiedad.disponible;
    propiedad.disponible = !propiedad.disponible;
    
    this.propiedadService.toggleDisponibilidad(propiedad.id, propiedad.disponible).subscribe({
      next: (propiedadActualizada: Propiedad) => {
        const mensaje = propiedad.disponible 
          ? 'Propiedad activada. Ahora aparece en búsquedas.'
          : 'Propiedad pausada. Ya no aparece en búsquedas.';
        
        Swal.fire({
          icon: 'success',
          title: propiedad.disponible ? 'Activada' : 'Pausada',
          text: mensaje,
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        
        const index = this.misPropiedades.findIndex(p => p.id === propiedad.id);
        if (index !== -1) {
          this.misPropiedades[index] = propiedadActualizada;
        }
      },
      error: (error: any) => {
        console.error('Error al actualizar disponibilidad:', error);
        propiedad.disponible = estadoAnterior;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al cambiar la disponibilidad de la propiedad',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  volverAGestionPropiedades(): void {
    this.seccionActiva = 'propiedades';
    // Recargar las propiedades para mostrar cambios actualizados
    this.cargarMisPropiedades();
  }

  // Helpers para la vista
  getTipoArrendadorLabel(tipo: string | undefined): string {
    const labels: { [key: string]: string } = {
      'propietario': 'Propietario',
      'inquilino_principal': 'Inquilino Principal',
      'administrador': 'Administrador'
    };
    return tipo ? labels[tipo] || tipo : '';
  }

  getEstrellas(total: number): number[] {
    return Array(total).fill(0).map((_, i) => i + 1);
  }



  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // ==================== GESTIÓN DE FOTOS ====================
  
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      const validacion = this.fotoUsuarioService.validarArchivo(file);
      if (!validacion.isValid) {
        Swal.fire({
          icon: 'error',
          title: 'Archivo inválido',
          text: validacion.error,
          confirmButtonColor: '#FF7F50'
        });
        input.value = '';
        return;
      }
      
      this.selectedFile = file;
    }
  }
  
  subirFoto(): void {
    if (!this.selectedFile) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin archivo',
        text: 'Por favor selecciona una foto',
        confirmButtonColor: '#FF7F50'
      });
      return;
    }
    
    const validacion = this.fotoUsuarioService.validarArchivo(this.selectedFile);
    if (!validacion.isValid) {
      Swal.fire({
        icon: 'error',
        title: 'Archivo inválido',
        text: validacion.error,
        confirmButtonColor: '#FF7F50'
      });
      this.selectedFile = null;
      return;
    }
    
    this.subiendoFoto = true;
    this.fotoUsuarioService.subirFoto(this.selectedFile, 'Foto de perfil', true).subscribe({
      next: (response) => {
        console.log('Foto subida exitosamente:', response);
        Swal.fire({
          icon: 'success',
          title: '¡Foto subida!',
          text: 'Tu foto de perfil ha sido actualizada exitosamente',
          confirmButtonColor: '#FF7F50',
          timer: 2000,
          showConfirmButton: false
        });
        this.selectedFile = null;
        this.subiendoFoto = false;
        this.cargarPerfil();
      },
      error: (error) => {
        console.error('Error al subir foto:', error);
        this.subiendoFoto = false;
        
        let mensajeError = 'Error al subir la foto';
        
        if (error.status === 500) {
          mensajeError = 'Error interno del servidor. Por favor, inténtalo más tarde.';
        } else if (error.status === 413) {
          mensajeError = 'El archivo es demasiado grande. Tamaño máximo: 5MB.';
        } else if (error.status === 415) {
          mensajeError = 'Tipo de archivo no soportado. Solo JPG, PNG, GIF y WebP.';
        } else if (error.status === 401) {
          mensajeError = 'No tienes permisos. Por favor, inicia sesión nuevamente.';
        } else if (error.error && error.error.detail) {
          mensajeError = error.error.detail;
        }
        
        Swal.fire({
          icon: 'error',
          title: 'Error al subir foto',
          text: mensajeError,
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }





  irAMisReviews(): void {
    this.router.navigate(['/reviews']);
  }
}
