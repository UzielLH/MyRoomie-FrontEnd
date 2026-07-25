import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReviewService, RelacionUsuario, Review } from '../../services/review.service';
import { AuthService } from '../../services/auth';
import { ReviewFormComponent } from '../../components/reviews/review-form/review-form.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-hacer-review',
  standalone: true,
  imports: [CommonModule, ReviewFormComponent],
  templateUrl: './hacer-review.component.html',
  styleUrl: './hacer-review.component.css'
})
export class HacerReviewComponent implements OnInit {
  private reviewService = inject(ReviewService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Datos
  relaciones: RelacionUsuario[] = [];
  relacionesSinReview: RelacionUsuario[] = [];
  reviewsYaHechas: Review[] = [];
  
  // Estado
  cargando = true;
  errorMessage = '';
  
  // Modal
  mostrarFormulario = false;
  usuarioSeleccionado: any = null;
  relacionSeleccionada: RelacionUsuario | null = null;

  // Usuario actual
  usuarioActualId: number | null = null;

  ngOnInit() {
    this.obtenerUsuarioActual();
    this.cargarRelacionesYReviews();
  }

  obtenerUsuarioActual() {
    const user = this.authService.getCurrentUser();
    this.usuarioActualId = user?.id || null;
  }

  cargarRelacionesYReviews() {
    this.cargando = true;
    this.errorMessage = '';

    // Cargar relaciones que permiten review
    this.reviewService.getMisRelaciones(false, true).subscribe({
      next: (relaciones) => {
        this.relaciones = relaciones;
        
        // Cargar reviews ya hechas
        this.reviewService.getMisReviewsDadas().subscribe({
          next: (reviews) => {
            this.reviewsYaHechas = reviews;
            this.filtrarRelacionesSinReview();
            this.cargando = false;
          },
          error: (error) => {
            console.error('Error al cargar reviews:', error);
            // Continuar sin reviews
            this.filtrarRelacionesSinReview();
            this.cargando = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al cargar relaciones:', error);
        this.errorMessage = 'Error al cargar las personas para calificar';
        this.cargando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar',
          text: 'No se pudieron cargar las personas para calificar. Por favor, intenta nuevamente.',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  filtrarRelacionesSinReview() {
    this.relacionesSinReview = this.relaciones.filter(relacion => {
      // Obtener el otro usuario (el que voy a calificar)
      const otroUsuarioId = relacion.usuario1 === this.usuarioActualId 
        ? relacion.usuario2 
        : relacion.usuario1;
      
      // Verificar si ya hice review a este usuario en esta propiedad
      const yaHiceReview = this.reviewsYaHechas.some(review => 
        review.calificado === otroUsuarioId && 
        review.propiedad === relacion.propiedad
      );
      
      return !yaHiceReview;
    });
  }

  getOtroUsuario(relacion: RelacionUsuario) {
    return relacion.usuario1 === this.usuarioActualId 
      ? relacion.usuario2_info 
      : relacion.usuario1_info;
  }

  abrirFormulario(relacion: RelacionUsuario) {
    const otroUsuario = this.getOtroUsuario(relacion);
    this.usuarioSeleccionado = otroUsuario;
    this.relacionSeleccionada = relacion;
    this.mostrarFormulario = true;
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
    this.usuarioSeleccionado = null;
    this.relacionSeleccionada = null;
  }

  onReviewCreated(review: Review) {
    // Agregar a la lista de reviews hechas
    this.reviewsYaHechas.push(review);
    
    // Re-filtrar las relaciones
    this.filtrarRelacionesSinReview();
    
    // Mostrar mensaje de éxito
    Swal.fire({
      icon: 'success',
      title: '¡Review enviada!',
      text: 'Tu review ha sido publicada exitosamente',
      confirmButtonColor: '#FF7F50',
      timer: 2000,
      showConfirmButton: false
    });
    
    // Cerrar formulario
    this.cerrarFormulario();
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getRolTexto(rol: string): string {
    const roles: { [key: string]: string } = {
      'inquilino': 'Inquilino',
      'arrendador': 'Arrendador'
    };
    return roles[rol] || rol;
  }

  volverAtras() {
    // Verificar el rol del usuario para redirigir correctamente
    const user = this.authService.getCurrentUser();
    
    if (user) {
      if (user.rol === 'arrendador') {
        this.router.navigate(['/perfil-arrendador']);
      } else if (user.rol === 'inquilino') {
        this.router.navigate(['/perfil-roomie']);
      } else {
        // Si no tiene rol definido, ir al inicio
        this.router.navigate(['/']);
      }
    } else {
      // Si no hay usuario logueado, ir al login
      this.router.navigate(['/login']);
    }
  }
}
