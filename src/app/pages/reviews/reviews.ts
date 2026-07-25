import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewService, Review, EstadisticasReview, RelacionUsuario } from '../../services/review.service';
import { RatingStarsComponent } from '../../components/reviews/rating-stars/rating-stars.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, RatingStarsComponent],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class ReviewsComponent implements OnInit {
  reviewsRecibidas: Review[] = [];
  reviewsDadas: Review[] = [];
  estadisticas: EstadisticasReview | null = null;
  
  vistaActual: 'recibidas' | 'dadas' = 'recibidas';
  cargando = true;
  error: string | null = null;

  constructor(private reviewService: ReviewService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.error = null;

    // Cargar reviews recibidas
    this.reviewService.getMisReviewsRecibidas().subscribe({
      next: (reviews) => {
        this.reviewsRecibidas = reviews;
      },
      error: (err) => {
        console.error('Error al cargar reviews recibidas:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar las reviews recibidas',
          confirmButtonColor: '#FF7F50'
        });
      }
    });

    // Cargar reviews dadas
    this.reviewService.getMisReviewsDadas().subscribe({
      next: (reviews) => {
        this.reviewsDadas = reviews;
      },
      error: (err) => {
        console.error('Error al cargar reviews dadas:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar las reviews dadas',
          confirmButtonColor: '#FF7F50'
        });
      }
    });

    // Cargar estadísticas
    this.reviewService.getEstadisticas().subscribe({
      next: (stats) => {
        this.estadisticas = stats;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar estadísticas:', err);
        this.error = 'No se pudieron cargar las estadísticas';
        this.cargando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar',
          text: 'No se pudieron cargar las estadísticas de reviews',
          confirmButtonColor: '#FF7F50'
        });
      }
    });


  }

  cambiarVista(vista: 'recibidas' | 'dadas'): void {
    this.vistaActual = vista;
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }


}
