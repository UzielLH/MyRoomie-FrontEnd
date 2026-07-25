import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SolicitudRentaService, SolicitudRenta, FiltrosSolicitudes } from '../../../services/solicitud-renta.service';
import { ReviewService } from '../../../services/review.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-solicitudes-roomie',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lista-solicitudes-roomie.component.html',
  styleUrl: './lista-solicitudes-roomie.component.css'
})
export class ListaSolicitudesRoomieComponent implements OnInit {
  solicitudService = inject(SolicitudRentaService);
  reviewService = inject(ReviewService);
  router = inject(Router);
  Math = Math;

  solicitudes: SolicitudRenta[] = [];
  estadisticas: any = null;
  cargando = true;
  errorMessage = '';
  
  filtros: FiltrosSolicitudes = {
    estado: '',
    ordenar_por: 'fecha_creacion',
    orden: 'desc',
    page: 1,
    page_size: 10
  };
  
  totalSolicitudes = 0;
  totalPaginas = 0;
  paginaActual = 1;
  
  mostrarFiltros = false;
  solicitudSeleccionada: SolicitudRenta | null = null;
  mostrarDetalle = false;

  opcionesEstado = [
    { valor: '', texto: 'Todos los estados' },
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'aceptada', texto: 'Aceptadas' },
    { valor: 'rechazada', texto: 'Rechazadas' },
    { valor: 'cancelada', texto: 'Canceladas' }
  ];

  opcionesOrden = [
    { valor: 'fecha_creacion', texto: 'Fecha de envío' },
    { valor: 'fecha_inicio_deseada', texto: 'Fecha de inicio' },
    { valor: 'presupuesto_ofrecido', texto: 'Presupuesto' }
  ];

  ngOnInit() {
    this.cargarSolicitudes();
    this.cargarEstadisticas();
  }

  cargarSolicitudes() {
    this.cargando = true;
    this.errorMessage = '';

    this.solicitudService.getMisSolicitudesEnviadas(this.filtros).subscribe({
      next: (respuesta) => {
        this.solicitudes = respuesta.results;
        this.totalSolicitudes = respuesta.count;
        this.totalPaginas = Math.ceil(respuesta.count / (this.filtros.page_size || 10));
        this.paginaActual = this.filtros.page || 1;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar solicitudes:', error);
        this.errorMessage = 'Error al cargar las solicitudes';
        this.cargando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar',
          text: 'No se pudieron cargar las solicitudes. Por favor, intenta nuevamente.',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  cargarEstadisticas() {
    this.solicitudService.getEstadisticasRoomie().subscribe({
      next: (stats) => {
        this.estadisticas = stats;
      },
      error: (error) => {
        console.error('Error al cargar estadísticas:', error);
      }
    });
  }

  aplicarFiltros() {
    this.filtros.page = 1;
    this.cargarSolicitudes();
  }

  limpiarFiltros() {
    this.filtros = {
      estado: '',
      ordenar_por: 'fecha_creacion',
      orden: 'desc',
      page: 1,
      page_size: 10
    };
    this.cargarSolicitudes();
  }

  cambiarPagina(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.filtros.page = pagina;
      this.cargarSolicitudes();
    }
  }

  verDetalle(solicitud: SolicitudRenta) {
    this.solicitudSeleccionada = solicitud;
    this.mostrarDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarDetalle = false;
    this.solicitudSeleccionada = null;
  }

  cancelarSolicitud(solicitud: SolicitudRenta) {
    if (!this.solicitudService.puedeEditarSolicitud(solicitud)) {
      return;
    }

    Swal.fire({
      title: '¿Cancelar solicitud?',
      text: '¿Estás seguro de que deseas cancelar esta solicitud? Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, mantener'
    }).then((result) => {
      if (result.isConfirmed) {
        this.solicitudService.cancelarSolicitud(solicitud.id).subscribe({
          next: (solicitudActualizada) => {
            const index = this.solicitudes.findIndex(s => s.id === solicitud.id);
            if (index !== -1) {
              this.solicitudes[index] = solicitudActualizada;
            }
            this.cargarEstadisticas();
            Swal.fire({
              icon: 'success',
              title: 'Solicitud cancelada',
              text: 'La solicitud ha sido cancelada exitosamente',
              confirmButtonColor: '#FF7F50',
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (error) => {
            console.error('Error al cancelar solicitud:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'No se pudo cancelar la solicitud. Intenta nuevamente.',
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }

  irAHacerReview(solicitud: SolicitudRenta) {
    if (!solicitud.arrendador) {
      Swal.fire({
        icon: 'warning',
        title: 'Información incompleta',
        text: 'No se puede hacer review sin información del arrendador',
        confirmButtonColor: '#FF7F50'
      });
      return;
    }

    // Primero verificar si ya existe una review
    this.reviewService.verificarReviewExistente(solicitud.arrendador.id, solicitud.propiedad_id).subscribe({
      next: (verificacion) => {
        if (verificacion.existe) {
          Swal.fire({
            icon: 'info',
            title: 'Review existente',
            text: 'Ya has hecho una review a este arrendador por esta propiedad. Serás redirigido para editarla.',
            confirmButtonColor: '#FF7F50'
          }).then(() => {
            this.router.navigate(['/hacer-review'], {
              queryParams: {
                usuario_id: solicitud.arrendador!.id,
                propiedad_id: solicitud.propiedad_id,
                editar: 'true'
              }
            });
          });
        } else {
          // No existe, verificar si puede crear una nueva
          this.reviewService.verificarRelacion(solicitud.arrendador!.id, solicitud.propiedad_id).subscribe({
            next: (response) => {
              if (response.puede_review) {
                this.router.navigate(['/hacer-review'], {
                  queryParams: {
                    usuario_id: solicitud.arrendador!.id,
                    propiedad_id: solicitud.propiedad_id
                  }
                });
              } else {
                Swal.fire({
                  icon: 'warning',
                  title: 'No disponible',
                  text: response.mensaje || 'No puedes hacer una review en este momento. El arrendador debe finalizar la renta primero.',
                  confirmButtonColor: '#FF7F50'
                });
              }
            },
            error: (error) => {
              console.error('Error al verificar relación:', error);
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al verificar si puedes hacer la review.',
                confirmButtonColor: '#FF7F50'
              });
            }
          });
        }
      },
      error: (error) => {
        console.error('Error al verificar review existente:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al verificar la review.',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatearFechaCompleta(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatearPrecio(precio: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(precio);
  }

  getDuracionTexto(meses: number): string {
    if (meses === 1) return '1 mes';
    if (meses < 12) return `${meses} meses`;
    if (meses === 12) return '1 año';
    return `${Math.floor(meses / 12)} años ${meses % 12 > 0 ? `y ${meses % 12} meses` : ''}`;
  }

  getEstadoClase(estado: string): string {
    const clases: { [key: string]: string } = {
      'pendiente': 'estado-pendiente',
      'aceptada': 'estado-aceptada',
      'rechazada': 'estado-rechazada',
      'cancelada': 'estado-cancelada'
    };
    return clases[estado] || '';
  }

  getEstadoIcono(estado: string): string {
    const iconos: { [key: string]: string } = {
      'pendiente': 'fas fa-clock',
      'aceptada': 'fas fa-check-circle',
      'rechazada': 'fas fa-times-circle',
      'cancelada': 'fas fa-ban'
    };
    return iconos[estado] || 'fas fa-question-circle';
  }

  getPaginasVisibles(): number[] {
    const paginas: number[] = [];
    const inicio = Math.max(1, this.paginaActual - 2);
    const fin = Math.min(this.totalPaginas, this.paginaActual + 2);
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }

  calcularTiempoTranscurrido(fecha: string): string {
    const ahora = new Date();
    const fechaSolicitud = new Date(fecha);
    const diferencia = ahora.getTime() - fechaSolicitud.getTime();
    
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor(diferencia / (1000 * 60 * 60));
    const minutos = Math.floor(diferencia / (1000 * 60));
    
    if (dias > 0) return `hace ${dias} día${dias > 1 ? 's' : ''}`;
    if (horas > 0) return `hace ${horas} hora${horas > 1 ? 's' : ''}`;
    if (minutos > 0) return `hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    return 'hace un momento';
  }

  hayFiltrosActivos(): boolean {
    return !!(this.filtros.estado || 
             this.filtros.ordenar_por !== 'fecha_creacion' || 
             this.filtros.orden !== 'desc');
  }
}
