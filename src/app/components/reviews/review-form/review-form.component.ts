import { Component, Input, Output, EventEmitter, OnInit, OnChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ReviewService, Review, RelacionUsuario } from '../../../services/review.service';
import { AuthService } from '../../../services/auth';
import { RatingStarsComponent } from '../rating-stars/rating-stars.component';

@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RatingStarsComponent],
  templateUrl: './review-form.component.html',
  styleUrls: ['./review-form.component.css']
})
export class ReviewFormComponent implements OnInit, OnChanges {
  @Input() usuarioACalificar: any = null;
  @Input() relacionInfo: RelacionUsuario | null = null;
  @Input() visible: boolean = false;
  @Input() reviewExistente: Review | null = null; // Nueva: para editar
  @Output() reviewCreated = new EventEmitter<Review>();
  @Output() reviewUpdated = new EventEmitter<Review>(); // Nueva: para actualización
  @Output() closed = new EventEmitter<void>();

  reviewForm!: FormGroup;
  enviando = false;
  error: string | null = null;
  modoEdicion = false; // Nueva: indica si está editando

  private authService = inject(AuthService);

  constructor(
    private fb: FormBuilder,
    private reviewService: ReviewService
  ) {}

  ngOnInit() {
    this.initForm();
  }

  ngOnChanges() {
    // Detectar si hay una review existente para modo edición
    if (this.reviewExistente) {
      this.modoEdicion = true;
      this.cargarReviewExistente();
    } else {
      this.modoEdicion = false;
    }
  }

  cargarReviewExistente() {
    if (this.reviewExistente && this.reviewForm) {
      this.reviewForm.patchValue({
        puntuacionGeneral: this.reviewExistente.puntuacion_general,
        puntuacionLimpieza: this.reviewExistente.puntuacion_limpieza || 0,
        puntuacionComunicacion: this.reviewExistente.puntuacion_comunicacion || 0,
        puntuacionRespeto: this.reviewExistente.puntuacion_respeto || 0,
        comentario: this.reviewExistente.comentario || ''
      });
    }
  }

  initForm() {
    this.reviewForm = this.fb.group({
      puntuacionGeneral: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      puntuacionLimpieza: [0, [Validators.min(0), Validators.max(5)]],
      puntuacionComunicacion: [0, [Validators.min(0), Validators.max(5)]],
      puntuacionRespeto: [0, [Validators.min(0), Validators.max(5)]],
      comentario: ['', [Validators.maxLength(500)]]
    });
  }

  updateRating(field: string, rating: number) {
    this.reviewForm.patchValue({ [field]: rating });
  }

  determinarTipoReview(): 'arrendador_a_inquilino' | 'inquilino_a_arrendador' {
    const usuarioActual = this.authService.getCurrentUser();
    
    if (!usuarioActual || !this.usuarioACalificar) {
      return 'inquilino_a_arrendador';
    }

    // Determinar según el rol del usuario actual
    if (usuarioActual.rol === 'arrendador') {
      return 'arrendador_a_inquilino';
    } else {
      return 'inquilino_a_arrendador';
    }
  }

  enviarReview() {
    if (this.reviewForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.enviando = true;
    this.error = null;

    const formValue = this.reviewForm.value;
    const reviewData = {
      calificado: this.usuarioACalificar?.id || this.usuarioACalificar,
      propiedad: this.relacionInfo?.propiedad || null,
      tipo: this.determinarTipoReview(),
      puntuacion_general: formValue.puntuacionGeneral,
      puntuacion_limpieza: formValue.puntuacionLimpieza || null,
      puntuacion_comunicacion: formValue.puntuacionComunicacion || null,
      puntuacion_respeto: formValue.puntuacionRespeto || null,
      comentario: formValue.comentario || ''
    };

    // Verificar si es actualización o creación
    if (this.modoEdicion && this.reviewExistente) {
      // Actualizar review existente
      this.reviewService.actualizarReview(this.reviewExistente.id, reviewData).subscribe({
        next: (review) => {
          this.reviewUpdated.emit(review);
          this.cerrar();
          this.resetForm();
        },
        error: (err) => {
          console.error('Error al actualizar review:', err);
          this.error = err.error?.message || 'Error al actualizar la review. Inténtalo de nuevo.';
          this.enviando = false;
        }
      });
    } else {
      // Crear nueva review
      this.reviewService.crearReview(reviewData).subscribe({
        next: (review) => {
          this.reviewCreated.emit(review);
          this.cerrar();
          this.resetForm();
        },
        error: (err) => {
          console.error('Error al crear review:', err);
          this.error = err.error?.message || 'Error al enviar la review. Inténtalo de nuevo.';
          this.enviando = false;
        }
      });
    }
  }

  markFormGroupTouched() {
    Object.keys(this.reviewForm.controls).forEach(key => {
      const control = this.reviewForm.get(key);
      control?.markAsTouched();
    });
  }

  resetForm() {
    this.reviewForm.reset();
    this.initForm();
    this.error = null;
  }

  cerrar() {
    this.closed.emit();
    this.resetForm();
  }

  getFieldError(fieldName: string): string | null {
    const field = this.reviewForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return 'Este campo es requerido';
      }
      if (field.errors['min']) {
        return 'Debes seleccionar al menos 1 estrella';
      }
      if (field.errors['max']) {
        return 'Máximo 5 estrellas';
      }
      if (field.errors['maxlength']) {
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
    }
    return null;
  }

  getCharacterCount(): number {
    return this.reviewForm.get('comentario')?.value?.length || 0;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.reviewForm.get(fieldName);
    return !!(field?.invalid && field.touched);
  }

  hasOptionalRatings(): boolean {
    const form = this.reviewForm.value;
    return !!(form.puntuacionLimpieza || form.puntuacionComunicacion || form.puntuacionRespeto);
  }
}
