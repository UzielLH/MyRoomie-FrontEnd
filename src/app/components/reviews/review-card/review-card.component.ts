import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Review } from '../../../services/review.service';
import { RatingStarsComponent } from '../rating-stars/rating-stars.component';

@Component({
  selector: 'app-review-card',
  standalone: true,
  imports: [CommonModule, RatingStarsComponent],
  templateUrl: './review-card.component.html',
  styleUrls: ['./review-card.component.css']
})
export class ReviewCardComponent {
  @Input() review!: Review;
  @Input() showProperty: boolean = true;
  @Input() showReviewer: boolean = true;
  @Input() compact: boolean = false;

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  getTipoReviewTexto(tipo: string): string {
    const tipos: { [key: string]: string } = {
      'arrendador_a_inquilino': 'Review de Arrendador',
      'inquilino_a_arrendador': 'Review de Inquilino'
    };
    return tipos[tipo] || tipo;
  }

  getInitials(nombre: string): string {
    return nombre.split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  hasDetailedRatings(): boolean {
    return !!(this.review.puntuacion_limpieza || 
              this.review.puntuacion_comunicacion || 
              this.review.puntuacion_respeto);
  }
}
