import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfilService, UsuarioCompleto } from '../../services/perfil.service';
import { ReviewService, Review, RelacionUsuario } from '../../services/review.service';
import { ReviewCardComponent } from '../../components/reviews/review-card/review-card.component';
import { ReviewFormComponent } from '../../components/reviews/review-form/review-form.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-detalle-arrendador',
  imports: [CommonModule, ReviewCardComponent, ReviewFormComponent],
  templateUrl: './detalle-arrendador.html',
  styleUrl: './detalle-arrendador.css'
})
export class DetalleArrendador implements OnInit {
  private perfilService = inject(PerfilService);
  private reviewService = inject(ReviewService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  // Datos del arrendador
  arrendador: UsuarioCompleto | null = null;
  arrendadorId: number | null = null;
  cargandoPerfil: boolean = true;
  errorMessage: string = '';
  
  // Reviews
  reviewsRecibidas: any[] = [];
  reviewsDadas: any[] = [];
  mostrarReviews: boolean = true; // Mostrar por defecto como en detalle-roomie
  cargandoReviews: boolean = false;
  
  // Review form
  mostrarFormularioReview: boolean = false;
  puedeEscribirReview: boolean = false;
  relacionActual: RelacionUsuario | null = null;

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      console.log('Parámetro ID recibido:', id, 'Tipo:', typeof id);
      
      if (id && !isNaN(Number(id))) {
        this.arrendadorId = Number(id);
        console.log('ID parseado correctamente:', this.arrendadorId);
        this.cargarPerfilArrendador(this.arrendadorId);
      } else {
        console.error('ID inválido recibido:', id);
        this.errorMessage = 'ID de arrendador no válido';
        this.cargandoPerfil = false;
      }
    });
  }

  cargarPerfilArrendador(userId: number) {
    this.cargandoPerfil = true;
    this.errorMessage = '';
    
    console.log('Cargando perfil para arrendador ID:', userId);
    
    this.perfilService.getPerfilArrendadorCompletoById(userId).subscribe({
      next: (usuario) => {
        console.log('Perfil de arrendador cargado:', usuario);
        console.log('Perfil arrendador específico:', usuario.perfil_arrendador);
        console.log('Tipo arrendador:', usuario.perfil_arrendador?.tipo_arrendador);
        console.log('Permite mascotas:', usuario.perfil_arrendador?.permite_mascotas);
        console.log('Permite fumadores:', usuario.perfil_arrendador?.permite_fumadores);
        console.log('Biografía:', usuario.perfil_arrendador?.biografia);
        
        this.arrendador = usuario;
        this.cargandoPerfil = false;
        
        // Cargar reviews del usuario
        this.cargarReviews(userId);
      },
      error: (error) => {
        console.error('Error al cargar perfil del arrendador:', error);
        console.error('Detalles del error:', error.status, error.message);
        this.errorMessage = 'Error al cargar el perfil del arrendador';
        this.cargandoPerfil = false;
      }
    });
  }

  cargarReviews(userId: number) {
    this.cargandoReviews = true;
    
    // Cargar reviews recibidas
    this.perfilService.getReviewsRecibidas(userId).subscribe({
      next: (reviews: any[]) => {
        this.reviewsRecibidas = reviews;
        this.cargandoReviews = false;
      },
      error: (error: any) => {
        console.error('Error al cargar reviews recibidas:', error);
        this.cargandoReviews = false;
      }
    });
    
    // Cargar reviews dadas
    this.perfilService.getReviewsDadas(userId).subscribe({
      next: (reviews: any[]) => {
        this.reviewsDadas = reviews;
      },
      error: (error: any) => {
        console.error('Error al cargar reviews dadas:', error);
      }
    });
  }

  toggleReviews() {
    this.mostrarReviews = !this.mostrarReviews;
  }

  getStars(rating: number): { full: boolean }[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push({ full: i <= Math.floor(rating) });
    }
    return stars;
  }

  getTotalReviews(): number {
    return this.reviewsRecibidas.length;
  }

  getPromedioCalificacion(): number {
    if (!this.arrendador) return 0;
    return (this.arrendador as any).promedio_calificacion || 0;
  }

  getTipoArrendadorLabel(tipo: string | undefined): string {
    if (!tipo) return '';
    const labels: { [key: string]: string } = {
      'propietario': 'Propietario',
      'inquilino_principal': 'Inquilino Principal',
      'administrador': 'Administrador'
    };
    return labels[tipo] || tipo;
  }

  getPreferenciaGeneroLabel(preferencia: string | undefined): string {
    if (!preferencia) return '';
    const labels: { [key: string]: string } = {
      'sin_preferencia': 'Sin preferencia',
      'hombres': 'Hombres',
      'mujeres': 'Mujeres'
    };
    return labels[preferencia] || preferencia;
  }

  getNivelInvolvementLabel(nivel: string | undefined): string {
    if (!nivel) return '';
    const labels: { [key: string]: string } = {
      'muy_presente': 'Muy presente',
      'presente': 'Presente',
      'distante': 'Distante'
    };
    return labels[nivel] || nivel;
  }

  getFlexibilidadLabel(flexibilidad: string | undefined): string {
    if (!flexibilidad) return '';
    const labels: { [key: string]: string } = {
      'muy_flexible': 'Muy flexible',
      'flexible': 'Flexible',
      'estricto': 'Estricto',
      'muy_estricto': 'Muy estricto'
    };
    return labels[flexibilidad] || flexibilidad;
  }

  getEstiloResolucionLabel(estilo: string | undefined): string {
    if (!estilo) return '';
    const labels: { [key: string]: string } = {
      'directo': 'Directo',
      'mediador': 'Mediador',
      'formal': 'Formal',
      'colaborativo': 'Colaborativo'
    };
    return labels[estilo] || estilo;
  }

  getPreferenciaDuracionLabel(duracion: string | undefined): string {
    if (!duracion) return '';
    const labels: { [key: string]: string } = {
      'corto_plazo': 'Corto plazo',
      'mediano_plazo': 'Mediano plazo',
      'largo_plazo': 'Largo plazo',
      'sin_preferencia': 'Sin preferencia'
    };
    return labels[duracion] || duracion;
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatRangoEdad(min?: number | null, max?: number | null): string {
    if (!min && !max) return 'Sin restricción de edad';
    if (min && max) return `${min} - ${max} años`;
    if (min) return `Desde ${min} años`;
    if (max) return `Hasta ${max} años`;
    return 'Sin restricción de edad';
  }

  // Métodos para el formulario de reviews
  abrirFormularioReview() {
    if (!this.arrendador) return;
    
    // Verificar si puede hacer review
    this.reviewService.verificarRelacion(this.arrendador.id).subscribe({
      next: (response) => {
        if (response.puede_review) {
          this.relacionActual = response.relacion || null;
          this.mostrarFormularioReview = true;
        } else {
          Swal.fire({
            icon: 'warning',
            title: 'No disponible',
            text: response.mensaje || 'No puedes hacer una review a este usuario en este momento.',
            confirmButtonColor: '#FF7F50'
          });
        }
      },
      error: (err) => {
        console.error('Error al verificar relación:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Error al verificar si puedes hacer la review.',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  cerrarFormularioReview() {
    this.mostrarFormularioReview = false;
    this.relacionActual = null;
  }

  onReviewCreated(review: Review) {
    // Agregar la nueva review a la lista
    this.reviewsRecibidas.unshift(review);
    this.cerrarFormularioReview();
    
    // Mostrar mensaje de éxito
    Swal.fire({
      icon: 'success',
      title: '¡Review enviada!',
      text: 'Tu review ha sido publicada exitosamente',
      confirmButtonColor: '#FF7F50',
      timer: 2000,
      showConfirmButton: false
    });
  }

  verificarPuedeEscribirReview() {
    if (!this.arrendador) return;
    
    this.reviewService.verificarRelacion(this.arrendador.id).subscribe({
      next: (response) => {
        this.puedeEscribirReview = response.puede_review;
        this.relacionActual = response.relacion || null;
      },
      error: (err) => {
        console.error('Error al verificar relación:', err);
        this.puedeEscribirReview = false;
      }
    });
  }

  volver() {
    this.router.navigate(['/arrendadores']);
  }
}
