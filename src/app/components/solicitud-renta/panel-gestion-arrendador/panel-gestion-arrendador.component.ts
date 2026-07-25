import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitudRentaService, SolicitudRenta, FiltrosSolicitudes, ResponderSolicitud } from '../../../services/solicitud-renta.service';
import { ReviewService } from '../../../services/review.service';
import { Router } from '@angular/router';
import { TiempoRelativoPipe } from '../../../pipes/tiempo-relativo.pipe';
import { interval, Subscription } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-panel-gestion-arrendador',
  standalone: true,
  imports: [CommonModule, FormsModule, TiempoRelativoPipe],
  templateUrl: './panel-gestion-arrendador.component.html',
  styleUrl: './panel-gestion-arrendador.component.css'
})
export class PanelGestionArrendadorComponent implements OnInit, OnDestroy {
  private solicitudService = inject(SolicitudRentaService);
  private reviewService = inject(ReviewService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // Timer para actualización de tiempos relativos
  private timerSubscription?: Subscription;
  public contadorActualizacion = 0;

  // Datos
  solicitudes: SolicitudRenta[] = [];
  estadisticas: any = null;
  
  // Estados
  cargando = true;
  errorMessage = '';
  
  // Filtros
  filtros: FiltrosSolicitudes = {
    estado: '',
    ordenar_por: 'fecha_creacion',
    orden: 'desc',
    page: 1,
    page_size: 10
  };
  
  // Paginación
  totalSolicitudes = 0;
  totalPaginas = 0;
  paginaActual = 1;
  
  // UI
  mostrarFiltros = false;
  solicitudSeleccionada: SolicitudRenta | null = null;
  mostrarDetalle = false;
  mostrarModalRespuesta = false;
  
  // Respuesta
  respuesta: ResponderSolicitud = {
    estado: 'aceptada',
    mensaje_respuesta: ''
  };
  enviandoRespuesta = false;
  errorRespuesta = '';

  // Finalizar renta
  mostrarModalFinalizarRenta = false;
  solicitudParaFinalizar: SolicitudRenta | null = null;
  finalizandoRenta = false;
  errorFinalizarRenta = '';

  // Opciones para filtros
  opcionesEstado = [
    { valor: '', texto: 'Todos los estados' },
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'aceptada', texto: 'Aceptadas' },
    { valor: 'rechazada', texto: 'Rechazadas' }
  ];

  opcionesOrden = [
    { valor: 'fecha_creacion', texto: 'Fecha de recepción' },
    { valor: 'fecha_inicio_deseada', texto: 'Fecha de inicio' },
    { valor: 'presupuesto_ofrecido', texto: 'Presupuesto' }
  ];

  ngOnInit() {
    this.cargarSolicitudes();
    this.cargarEstadisticas();
    this.iniciarTimerActualizacion();
  }

  ngOnDestroy() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  private iniciarTimerActualizacion() {
    // Actualizar cada 60 segundos para mostrar cambios en tiempo relativo
    this.timerSubscription = interval(60000).subscribe(() => {
      this.contadorActualizacion++;
      this.cdr.detectChanges();
    });
  }

  cargarSolicitudes() {
    this.cargando = true;
    this.errorMessage = '';

    this.solicitudService.getMisSolicitudesRecibidas(this.filtros).subscribe({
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
    this.solicitudService.getEstadisticasArrendador().subscribe({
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

  abrirModalRespuesta(solicitud: SolicitudRenta, accion: 'aceptada' | 'rechazada') {
    if (!this.solicitudService.puedeResponderSolicitud(solicitud)) {
      return;
    }

    this.solicitudSeleccionada = solicitud;
    this.respuesta = {
      estado: accion,
      mensaje_respuesta: ''
    };
    this.errorRespuesta = '';
    this.mostrarModalRespuesta = true;
  }

  cerrarModalRespuesta() {
    this.mostrarModalRespuesta = false;
    this.solicitudSeleccionada = null;
    this.respuesta = {
      estado: 'aceptada',
      mensaje_respuesta: ''
    };
    this.errorRespuesta = '';
  }

  enviarRespuesta() {
    if (!this.solicitudSeleccionada) return;

    // Validar mensaje si es requerido
    if (this.respuesta.estado === 'rechazada' && !this.respuesta.mensaje_respuesta?.trim()) {
      this.errorRespuesta = 'Debe proporcionar un motivo para el rechazo';
      return;
    }

    this.enviandoRespuesta = true;
    this.errorRespuesta = '';

    this.solicitudService.responderSolicitud(this.solicitudSeleccionada.id, this.respuesta).subscribe({
      next: (solicitudActualizada) => {
        // Actualizar la solicitud en la lista
        const index = this.solicitudes.findIndex(s => s.id === this.solicitudSeleccionada!.id);
        if (index !== -1) {
          this.solicitudes[index] = solicitudActualizada;
        }
        
        // Recargar estadísticas
        this.cargarEstadisticas();
        this.enviandoRespuesta = false;
        this.cerrarModalRespuesta();
        
        Swal.fire({
          icon: 'success',
          title: this.respuesta.estado === 'aceptada' ? '¡Solicitud aceptada!' : 'Solicitud rechazada',
          text: this.respuesta.estado === 'aceptada' 
            ? 'Has aceptado la solicitud exitosamente. El inquilino será notificado.'
            : 'Has rechazado la solicitud. El inquilino será notificado.',
          confirmButtonColor: '#FF7F50',
          timer: 3000
        });
      },
      error: (error) => {
        console.error('Error al responder solicitud:', error);
        this.enviandoRespuesta = false;
        
        if (error.status === 400 && error.error?.detail) {
          this.errorRespuesta = error.error.detail;
        } else {
          this.errorRespuesta = 'Error al enviar la respuesta. Inténtalo de nuevo.';
        }
        
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: this.errorRespuesta,
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  // Métodos de utilidad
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

  hayFiltrosActivos(): boolean {
    return !!(this.filtros.estado || 
             this.filtros.ordenar_por !== 'fecha_creacion' || 
             this.filtros.orden !== 'desc');
  }

  getUrgenciaClase(fechaInicio: string): string {
    const hoy = new Date();
    const inicio = new Date(fechaInicio);
    const diasRestantes = Math.ceil((inicio.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diasRestantes <= 7) return 'urgente';
    if (diasRestantes <= 30) return 'pronto';
    return 'normal';
  }

  getDiasRestantes(fechaInicio: string): number {
    const hoy = new Date();
    const inicio = new Date(fechaInicio);
    return Math.ceil((inicio.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  }

  // ==================== FINALIZAR RENTA ====================

  abrirModalFinalizarRenta(solicitud: SolicitudRenta) {
    if (solicitud.estado !== 'aceptada') {
      return;
    }
    this.solicitudParaFinalizar = solicitud;
    this.mostrarModalFinalizarRenta = true;
    this.errorFinalizarRenta = '';
  }

  cerrarModalFinalizarRenta() {
    this.mostrarModalFinalizarRenta = false;
    this.solicitudParaFinalizar = null;
    this.errorFinalizarRenta = '';
  }

  finalizarRenta() {
    if (!this.solicitudParaFinalizar) return;

    Swal.fire({
      title: '¿Finalizar renta?',
      text: '¿Estás seguro de que deseas finalizar esta renta? Esto habilitará las reviews.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#FF7F50',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, finalizar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.finalizandoRenta = true;
        this.errorFinalizarRenta = '';

        this.solicitudService.finalizarRenta(this.solicitudParaFinalizar!.id).subscribe({
          next: (response) => {
            console.log('Respuesta de finalizarRenta:', response);
            this.finalizandoRenta = false;
            this.cerrarModalFinalizarRenta();
            
            Swal.fire({
              icon: 'success',
              title: '¡Renta finalizada!',
              text: response.message || 'La renta ha sido finalizada exitosamente. Ahora puedes hacer una review.',
              confirmButtonColor: '#FF7F50',
              timer: 3000
            });
            
            this.cargarSolicitudes();
          },
          error: (error) => {
            console.error('Error al finalizar renta:', error);
            this.errorFinalizarRenta = error.error?.detail || 'Error al finalizar la renta. Inténtalo de nuevo.';
            this.finalizandoRenta = false;
            
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: this.errorFinalizarRenta,
              confirmButtonColor: '#FF7F50'
            });
          }
        });
      }
    });
  }

  irAHacerReview(solicitud: SolicitudRenta) {
    if (!solicitud.roomie_id) {
      Swal.fire({
        icon: 'warning',
        title: 'Información incompleta',
        text: 'No se puede hacer review sin información del inquilino',
        confirmButtonColor: '#FF7F50'
      });
      return;
    }

    this.router.navigate(['/hacer-review'], {
      queryParams: {
        usuario_id: solicitud.roomie_id,
        propiedad_id: solicitud.propiedad_id
      }
    });
  }
}
