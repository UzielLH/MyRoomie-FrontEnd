import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitudRentaService, CrearSolicitudRenta, Habitacion } from '../../../services/solicitud-renta.service';
import { UsuarioCompleto } from '../../../services/perfil.service';

@Component({
  selector: 'app-modal-solicitud-renta',
  imports: [CommonModule, FormsModule],
  templateUrl: './modal-solicitud-renta.component.html',
  styleUrl: './modal-solicitud-renta.component.css'
})
export class ModalSolicitudRentaComponent implements OnInit {
  private solicitudService = inject(SolicitudRentaService);

  @Input() mostrar: boolean = false;
  @Input() arrendador!: UsuarioCompleto;
  @Input() propiedadId?: number;
  @Output() cerrar = new EventEmitter<void>();
  @Output() solicitudEnviada = new EventEmitter<void>();

  // Datos del formulario
  solicitud: CrearSolicitudRenta = {
    arrendador: 0,
    fecha_inicio_deseada: '',
    duracion_meses: 6,
    presupuesto_ofrecido: 0,
    mensaje_personal: ''
  };

  // Estados del componente
  enviandoSolicitud = false;
  errorMessage = '';
  mostrarConfirmacion = false;

  // Opciones de duración
  opcionesDuracion = [
    { valor: 1, texto: '1 mes' },
    { valor: 3, texto: '3 meses' },
    { valor: 6, texto: '6 meses' },
    { valor: 12, texto: '1 año' },
    { valor: 24, texto: '2 años' }
  ];

  // Propiedad para la fecha mínima
  get fechaMinima(): string {
    const mañana = new Date();
    mañana.setDate(mañana.getDate() + 1);
    return mañana.toISOString().split('T')[0];
  }

  @Input() precioSugerido: number = 0;

  // ... (existing properties)

  ngOnInit() {
    console.log('Modal ngOnInit - arrendador:', this.arrendador);
    console.log('Modal ngOnInit - propiedadId:', this.propiedadId);
    
    if (this.arrendador && this.arrendador.id) {
      this.solicitud.arrendador = this.arrendador.id;
    }
    
    if (this.propiedadId) {
      this.solicitud.propiedad = this.propiedadId;
    }

    this.solicitud.presupuesto_ofrecido = this.precioSugerido;
    this.solicitud.fecha_inicio_deseada = this.fechaMinima;
    
    console.log('Solicitud inicializada:', this.solicitud);
  }



  validarFormulario(): boolean {
    if (!this.solicitud.fecha_inicio_deseada) {
      this.errorMessage = 'Debe seleccionar una fecha de inicio';
      return false;
    }

    if (this.solicitud.duracion_meses < 1) {
      this.errorMessage = 'La duración debe ser de al menos 1 mes';
      return false;
    }

    if (this.solicitud.presupuesto_ofrecido <= 0) {
      this.errorMessage = 'Debe especificar un presupuesto válido';
      return false;
    }

    if (!this.solicitud.mensaje_personal.trim()) {
      this.errorMessage = 'Debe incluir un mensaje personal';
      return false;
    }

    if (this.solicitud.mensaje_personal.length < 20) {
      this.errorMessage = 'El mensaje personal debe tener al menos 20 caracteres';
      return false;
    }

    return true;
  }

  mostrarResumenConfirmacion() {
    if (!this.validarFormulario()) {
      return;
    }
    
    this.errorMessage = '';
    this.mostrarConfirmacion = true;
  }

  confirmarEnvio() {
    if (!this.validarFormulario()) {
      return;
    }

    // Verificar que arrendador esté definido
    if (!this.solicitud.arrendador || this.solicitud.arrendador === 0) {
      this.errorMessage = 'Error: No se pudo identificar al arrendador';
      console.error('arrendador no válido:', this.solicitud.arrendador);
      return;
    }

    console.log('Enviando solicitud:', this.solicitud);

    this.enviandoSolicitud = true;
    this.errorMessage = '';

    this.solicitudService.crearSolicitud(this.solicitud).subscribe({
      next: (solicitudCreada) => {
        console.log('Solicitud creada exitosamente:', solicitudCreada);
        this.enviandoSolicitud = false;
        this.solicitudEnviada.emit();
        this.cerrarModal();
      },
      error: (error) => {
        console.error('Error al crear solicitud:', error);
        this.enviandoSolicitud = false;
        
        if (error.status === 400 && error.error?.detail) {
          this.errorMessage = error.error.detail;
        } else if (error.status === 409) {
          this.errorMessage = 'Ya tienes una solicitud pendiente con este arrendador';
        } else {
          this.errorMessage = 'Error al enviar la solicitud. Inténtalo de nuevo.';
        }
      }
    });
  }

  cancelarConfirmacion() {
    this.mostrarConfirmacion = false;
  }

  cerrarModal() {
    this.mostrar = false;
    this.mostrarConfirmacion = false;
    this.errorMessage = '';
    
    // Resetear formulario
    this.solicitud = {
      arrendador: this.arrendador?.id || 0,
      propiedad: this.propiedadId,
      fecha_inicio_deseada: this.fechaMinima,
      duracion_meses: 6,
      presupuesto_ofrecido: this.precioSugerido,
      mensaje_personal: ''
    };
    
    this.cerrar.emit();
  }

  // Métodos de utilidad para el template
  formatearPrecio(precio: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(precio);
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getDuracionTexto(meses: number): string {
    if (meses === 1) return '1 mes';
    if (meses < 12) return `${meses} meses`;
    if (meses === 12) return '1 año';
    return `${Math.floor(meses / 12)} años ${meses % 12 > 0 ? `y ${meses % 12} meses` : ''}`;
  }

  calcularFechaFin(): string {
    if (!this.solicitud.fecha_inicio_deseada) return '';
    
    const fechaInicio = new Date(this.solicitud.fecha_inicio_deseada);
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMonth(fechaFin.getMonth() + this.solicitud.duracion_meses);
    
    return fechaFin.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  calcularCostoTotal(): number {
    return this.solicitud.presupuesto_ofrecido * this.solicitud.duracion_meses;
  }
}
