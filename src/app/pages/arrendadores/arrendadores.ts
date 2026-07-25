import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PerfilService, UsuarioCompleto } from '../../services/perfil.service';
import { ReviewService } from '../../services/review.service';
import { forkJoin } from 'rxjs';

interface Arrendador {
  id: number;
  name: string;
  location: string;
  rating: number;
  avatar: string;
  gender: string;
  highlighted?: boolean;
  username: string;
  // Campos del perfil arrendador
  tipo_arrendador?: string;
  preferencia_genero?: string;
  edad_minima_inquilino?: number | null;
  edad_maxima_inquilino?: number | null;
  permite_mascotas?: boolean;
  permite_fumadores?: boolean;
  permite_visitas?: boolean;
  permite_parejas?: boolean;
  horario_silencio?: string;
  internet_incluido?: boolean;
  limpieza_incluida?: boolean;
  verificado?: boolean;
  propiedades_activas?: number;
  biografia?: string;
  tiempo_respuesta_promedio?: string;
}

@Component({
  selector: 'app-arrendadores',
  imports: [CommonModule, FormsModule],
  templateUrl: './arrendadores.html',
  styleUrl: './arrendadores.css'
})
export class Arrendadores implements OnInit {
  private perfilService = inject(PerfilService);
  private reviewService = inject(ReviewService);
  private router = inject(Router);
  
  // Propiedades de búsqueda y filtros
  searchTerm: string = '';
  selectedLocation: string = '';
  minRating: number = 0;
  showFilters: boolean = false;

  // Filtros específicos para Arrendadores
  filtroTipoArrendador: string = ''; // '', 'propietario', 'inquilino_principal', 'administrador'
  filtroPreferenciaGenero: string = ''; // '', 'sin_preferencia', 'hombres', 'mujeres'
  filtroPermiteMascotas: string = ''; // '', 'si', 'no'
  filtroPermiteFumadores: string = ''; // '', 'si', 'no'
  filtroPermiteVisitas: string = ''; // '', 'si', 'no'
  filtroPermiteParejas: string = ''; // '', 'si', 'no'
  filtroInternetIncluido: string = ''; // '', 'si', 'no'
  filtroLimpiezaIncluida: string = ''; // '', 'si', 'no'
  filtroVerificado: string = ''; // '', 'si', 'no'
  
  // Datos de arrendadores
  arrendadores: Arrendador[] = [];
  filteredArrendadores: Arrendador[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  ngOnInit() {
    this.cargarArrendadores();
  }

  cargarArrendadores() {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.perfilService.buscarArrendadores().subscribe({
      next: (usuarios: UsuarioCompleto[]) => {
        // Crear observables para obtener las reviews de cada usuario
        const reviewsObservables = usuarios.map(usuario => 
          this.reviewService.getReviewsPorCalificado(usuario.id)
        );
        
        // Ejecutar todas las peticiones de reviews en paralelo
        forkJoin(reviewsObservables).subscribe({
          next: (reviewsArray) => {
            this.arrendadores = usuarios.map((usuario, index) => {
              const reviews = reviewsArray[index];
              const rating = this.calcularPromedioCalificacion(reviews);
              return this.mapearUsuarioAArrendador(usuario, rating);
            });
            this.filteredArrendadores = [...this.arrendadores];
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Error al cargar reviews:', error);
            // Si falla la carga de reviews, crear arrendadores sin calificación
            this.arrendadores = usuarios.map(usuario => this.mapearUsuarioAArrendador(usuario, 0));
            this.filteredArrendadores = [...this.arrendadores];
            this.isLoading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al cargar arrendadores:', error);
        this.errorMessage = 'Error al cargar los arrendadores. Por favor, intenta de nuevo.';
        this.isLoading = false;
      }
    });
  }

  private calcularPromedioCalificacion(reviews: any[]): number {
    if (!reviews || reviews.length === 0) {
      return 0;
    }
    
    const sumaCalificaciones = reviews.reduce((suma, review) => {
      return suma + (review.puntuacion_general || 0);
    }, 0);
    
    const promedio = sumaCalificaciones / reviews.length;
    return Math.round(promedio * 10) / 10; // Redondear a 1 decimal
  }

  private mapearUsuarioAArrendador(usuario: UsuarioCompleto, rating: number): Arrendador {
    return {
      id: usuario.id,
      name: `${usuario.nombre} ${usuario.apellido}`.toUpperCase(),
      location: 'Ubicación no disponible',
      rating: rating,
      avatar: usuario.foto_principal || 'assets/images/default-avatar.jpg',
      gender: 'sin especificar',
      username: usuario.username,
      tipo_arrendador: usuario.perfil_arrendador?.tipo_arrendador,
      preferencia_genero: usuario.perfil_arrendador?.preferencia_genero,
      edad_minima_inquilino: usuario.perfil_arrendador?.edad_minima_inquilino,
      edad_maxima_inquilino: usuario.perfil_arrendador?.edad_maxima_inquilino,
      permite_mascotas: usuario.perfil_arrendador?.permite_mascotas,
      permite_fumadores: usuario.perfil_arrendador?.permite_fumadores,
      permite_visitas: usuario.perfil_arrendador?.permite_visitas,
      permite_parejas: usuario.perfil_arrendador?.permite_parejas,
      horario_silencio: usuario.perfil_arrendador?.horario_silencio,
      internet_incluido: usuario.perfil_arrendador?.internet_incluido,
      limpieza_incluida: usuario.perfil_arrendador?.limpieza_incluida,
      verificado: usuario.perfil_arrendador?.verificado,
      propiedades_activas: usuario.perfil_arrendador?.propiedades_activas,
      biografia: usuario.perfil_arrendador?.biografia,
      tiempo_respuesta_promedio: usuario.perfil_arrendador?.tiempo_respuesta_promedio
    };
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  onSearchInput() {
    this.applyFilters();
  }

  onFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    this.filteredArrendadores = this.arrendadores.filter(arrendador => {
      // Filtro por término de búsqueda
      const searchLower = this.searchTerm.toLowerCase();
      const matchesSearch = !this.searchTerm || 
        arrendador.name.toLowerCase().includes(searchLower) ||
        arrendador.location.toLowerCase().includes(searchLower) ||
        arrendador.username.toLowerCase().includes(searchLower);

      // Filtro por ubicación
      const matchesLocation = !this.selectedLocation || 
        arrendador.location.toLowerCase().includes(this.selectedLocation.toLowerCase());

      // Filtro por calificación
      const matchesRating = arrendador.rating >= this.minRating;

      // Filtro por tipo de arrendador
      const matchesTipo = !this.filtroTipoArrendador || 
        arrendador.tipo_arrendador === this.filtroTipoArrendador;

      // Filtro por preferencia de género
      const matchesPreferenciaGenero = !this.filtroPreferenciaGenero || 
        arrendador.preferencia_genero === this.filtroPreferenciaGenero;

      // Filtro por permite mascotas
      const matchesPermiteMascotas = !this.filtroPermiteMascotas || 
        (this.filtroPermiteMascotas === 'si' ? arrendador.permite_mascotas === true : arrendador.permite_mascotas === false);
      
      // Filtro por permite fumadores
      const matchesPermiteFumadores = !this.filtroPermiteFumadores || 
        (this.filtroPermiteFumadores === 'si' ? arrendador.permite_fumadores === true : arrendador.permite_fumadores === false);
      
      // Filtro por permite visitas
      const matchesPermiteVisitas = !this.filtroPermiteVisitas || 
        (this.filtroPermiteVisitas === 'si' ? arrendador.permite_visitas === true : arrendador.permite_visitas === false);
      
      // Filtro por permite parejas
      const matchesPermiteParejas = !this.filtroPermiteParejas || 
        (this.filtroPermiteParejas === 'si' ? arrendador.permite_parejas === true : arrendador.permite_parejas === false);
      
      // Filtro por internet incluido
      const matchesInternet = !this.filtroInternetIncluido || 
        (this.filtroInternetIncluido === 'si' ? arrendador.internet_incluido === true : arrendador.internet_incluido === false);
      
      
      // Filtro por limpieza incluida
      const matchesLimpieza = !this.filtroLimpiezaIncluida || 
        (this.filtroLimpiezaIncluida === 'si' ? arrendador.limpieza_incluida === true : arrendador.limpieza_incluida === false);
      
      // Filtro por verificado
      const matchesVerificado = !this.filtroVerificado || 
        (this.filtroVerificado === 'si' ? arrendador.verificado === true : arrendador.verificado === false);

      return matchesSearch && matchesLocation && matchesRating && matchesTipo && 
             matchesPreferenciaGenero && matchesPermiteMascotas && matchesPermiteFumadores &&
             matchesPermiteVisitas && matchesPermiteParejas && matchesInternet && 
             matchesLimpieza && matchesVerificado;
    });
  }

  getStars(rating: number): { full: boolean }[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push({ full: i <= Math.floor(rating) });
    }
    return stars;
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

  viewDetails(arrendador: Arrendador) {
    // Navegar al componente de detalle del arrendador
    this.router.navigate(['/detalle-arrendador', arrendador.id]);
  }
}
