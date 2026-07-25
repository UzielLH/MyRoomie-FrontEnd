import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfilService, UsuarioCompleto } from '../../services/perfil.service';
import { Auth } from '../../services/auth';
import { ReviewService, RelacionUsuario, VerificarRelacionResponse } from '../../services/review.service';
import { ReviewFormComponent } from '../../components/reviews/review-form/review-form.component';
import { ReviewCardComponent } from '../../components/reviews/review-card/review-card.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-detalle-roomie',
  imports: [CommonModule, ReviewFormComponent, ReviewCardComponent],
  templateUrl: './detalle-roomie.html',
  styleUrl: './detalle-roomie.css'
})
export class DetalleRoomie implements OnInit {
  private perfilService = inject(PerfilService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(Auth);
  private reviewService = inject(ReviewService);
  
  // Datos del roomie
  roomie: UsuarioCompleto | null = null;
  roomieId: number | null = null;
  cargandoPerfil: boolean = true;
  errorMessage: string = '';
  
  // Reviews
  reviewsRecibidas: any[] = [];
  reviewsDadas: any[] = [];
  mostrarReviews: boolean = true;
  cargandoReviews: boolean = false;

  // State for review form
  usuarioActual: any = null;
  relacionParaReview: RelacionUsuario | null = null;
  puedeDejarReview = false;
  cargandoCheckReview = false;
  mostrarReviewModal = false;

  ngOnInit() {
    this.usuarioActual = this.authService.getUserData();

    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.roomieId = +id;
        this.cargarPerfilRoomie(this.roomieId);
      } else {
        this.errorMessage = 'ID de roomie no válido';
        this.cargandoPerfil = false;
      }
    });
  }

  cargarPerfilRoomie(userId: number) {
    this.cargandoPerfil = true;
    this.errorMessage = '';
    
    this.perfilService.getPerfilCompletoById(userId).subscribe({
      next: (usuario) => {
        this.roomie = usuario;
        this.cargandoPerfil = false;
        this.cargarReviews(userId);
        this.verificarPosibilidadDeReview();
      },
      error: (error) => {
        this.errorMessage = 'Error al cargar el perfil del roomie';
        this.cargandoPerfil = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar',
          text: 'No se pudo cargar el perfil del roomie. Por favor, intenta nuevamente.',
          confirmButtonColor: '#FF7F50'
        });
      }
    });
  }

  verificarPosibilidadDeReview() {
    if (this.usuarioActual && this.usuarioActual.rol === 'arrendador' && this.roomieId) {
      this.cargandoCheckReview = true;
      this.reviewService.verificarRelacion(this.roomieId).subscribe({
        next: (res: VerificarRelacionResponse) => {
          this.puedeDejarReview = res.puede_review;
          if (res.puede_review && res.relacion) {
            this.relacionParaReview = res.relacion;
          }
          this.cargandoCheckReview = false;
        },
        error: () => {
          this.cargandoCheckReview = false;
        }
      });
    }
  }

  cargarReviews(userId: number) {
    this.cargandoReviews = true;
    this.perfilService.getReviewsRecibidas(userId).subscribe({
      next: (reviews: any[]) => {
        this.reviewsRecibidas = reviews;
        this.cargandoReviews = false;
      },
      error: (error: any) => {
        this.cargandoReviews = false;
      }
    });
    
    this.perfilService.getReviewsDadas(userId).subscribe({
      next: (reviews: any[]) => {
        this.reviewsDadas = reviews;
      },
      error: (error: any) => {}
    });
  }

  toggleReviews() {
    this.mostrarReviews = true;
  }

  abrirReviewModal() {
    this.mostrarReviewModal = true;
  }

  cerrarReviewModal() {
    this.mostrarReviewModal = false;
  }

  onReviewEnviada() {
    this.cerrarReviewModal();
    if(this.roomieId) {
      this.cargarReviews(this.roomieId);
      this.verificarPosibilidadDeReview();
    }
    Swal.fire({
      icon: 'success',
      title: '¡Review enviada!',
      text: 'Tu review ha sido publicada exitosamente',
      confirmButtonColor: '#FF7F50',
      timer: 2000,
      showConfirmButton: false
    });
  }

  getStars(rating: number): { full: boolean }[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push({ full: i <= Math.floor(rating) });
    }
    return stars;
  }

  getTotalReviews(): number {
    return this.reviewsRecibidas.length + this.reviewsDadas.length;
  }

  getPromedioCalificacion(): number {
    if (!this.roomie) return 0;
    return (this.roomie as any).promedio_calificacion || 0;
  }

  getNivelLabel(nivel: string | undefined): string {
    if (!nivel) return '';
    const labels: { [key: string]: string } = {
      'muy_limpio': 'Muy Limpio',
      'limpio': 'Limpio',
      'normal': 'Normal',
      'relajado': 'Relajado',
      'muy_silencioso': 'Muy Silencioso',
      'silencioso': 'Silencioso',
      'ruidoso': 'Ruidoso',
      'muy_social': 'Muy Social',
      'social': 'Social',
      'equilibrado': 'Equilibrado',
      'reservado': 'Reservado'
    };
    return labels[nivel] || nivel;
  }

  formatPresupuesto(min?: number | null, max?: number | null): string {
    if (!min && !max) return 'No especificado';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `Desde $${min.toLocaleString()}`;
    if (max) return `Hasta $${max.toLocaleString()}`;
    return 'No especificado';
  }

  volver() {
    this.router.navigate(['/roomies']);
  }
}
