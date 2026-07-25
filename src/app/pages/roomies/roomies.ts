import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PerfilService, UsuarioCompleto } from '../../services/perfil.service';
import { ReviewService } from '../../services/review.service';
import { forkJoin } from 'rxjs';

interface Roomie {
  id: number;
  name: string;
  location: string;
  rating: number;
  avatar: string;
  gender: string;
  highlighted?: boolean;
  username: string;
  edad: number;
  // Campos del perfil roomie
  presupuesto_min?: number | null;
  presupuesto_max?: number | null;
  zona_preferida?: string;
  fumador?: boolean;
  mascotas?: boolean;
  horario_trabajo?: string;
  nivel_limpieza?: string;
  nivel_ruido?: string;
  sociabilidad?: string;
  visitas_frecuentes?: boolean;
  biografia?: string;
  buscando_desde?: string | null;
  verificado?: boolean;
  ocupacion?: string;
  intereses?: any[];
  dealbreakers?: any[];
}

@Component({
  selector: 'app-roomies',
  imports: [CommonModule, FormsModule],
  templateUrl: './roomies.html',
  styleUrl: './roomies.css'
})
export class Roomies implements OnInit {
  private perfilService = inject(PerfilService);
  private reviewService = inject(ReviewService);
  private router = inject(Router);
  
  // Propiedades de búsqueda y filtros
  searchTerm: string = '';
  selectedLocation: string = '';
  minRating: number = 0;
  showFilters: boolean = false;

  // Filtros específicos para Roomies
  filtroFumador: string = ''; // '', 'si', 'no'
  filtroMascotas: string = ''; // '', 'si', 'no'
  filtroNivelLimpieza: string = ''; // '', 'muy_limpio', 'limpio', 'normal', 'relajado'
  filtroNivelRuido: string = ''; // '', 'muy_silencioso', 'silencioso', 'normal', 'ruidoso'
  filtroSociabilidad: string = ''; // '', 'muy_social', 'social', 'equilibrado', 'reservado'
  filtroVisitasFrecuentes: string = ''; // '', 'si', 'no'
  filtroZonaPreferida: string = ''; // '', zona específica
  filtroPresupuestoMin: number | null = null;
  filtroPresupuestoMax: number | null = null;
  filtroVerificado: string = ''; // '', 'si', 'no'
  
  // Datos de roomies
  roomies: Roomie[] = [];
  filteredRoomies: Roomie[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  ngOnInit() {
    this.cargarRoomies();
  }

  cargarRoomies() {
    this.isLoading = true;
    this.errorMessage = '';
    
    console.log(' Iniciando carga de roomies...');
    
    this.perfilService.buscarRoomies().subscribe({
      next: (usuarios: UsuarioCompleto[]) => {
        console.log(' Usuarios recibidos del backend:', usuarios);
        console.log(' Cantidad de usuarios:', usuarios.length);
        
        if (usuarios.length === 0) {
          console.log(' No se encontraron roomies en la base de datos');
          this.roomies = [];
          this.filteredRoomies = [];
          this.isLoading = false;
          return;
        }
        
        // Crear observables para obtener las reviews de cada usuario
        const reviewsObservables = usuarios.map(usuario => {
          console.log(` Obteniendo reviews para usuario ${usuario.id} (${usuario.nombre})`);
          return this.reviewService.getReviewsPorCalificado(usuario.id);
        });
        
        // Ejecutar todas las peticiones de reviews en paralelo
        forkJoin(reviewsObservables).subscribe({
          next: (reviewsArray) => {
            console.log(' Reviews obtenidas:', reviewsArray);
            this.roomies = usuarios.map((usuario, index) => {
              const reviews = reviewsArray[index];
              const rating = this.calcularPromedioCalificacion(reviews);
              const roomie = this.mapearUsuarioARoomie(usuario, rating);
              console.log(` Roomie procesado:`, roomie);
              return roomie;
            });
            this.filteredRoomies = [...this.roomies];
            this.isLoading = false;
            console.log(' Carga de roomies completada exitosamente');
          },
          error: (error) => {
            console.error(' Error al cargar reviews:', error);
            // Si falla la carga de reviews, crear roomies sin calificación
            this.roomies = usuarios.map(usuario => this.mapearUsuarioARoomie(usuario, 0));
            this.filteredRoomies = [...this.roomies];
            this.isLoading = false;
            console.log(' Roomies cargados sin calificaciones debido a error en reviews');
          }
        });
      },
      error: (error) => {
        console.error(' Error al cargar roomies desde el backend:', error);
        console.error('🔗 URL del endpoint:', 'http://localhost:8000/api/users/usuarios/roomies/');
        this.errorMessage = 'Error al cargar los roomies. Por favor, intenta de nuevo.';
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

  private mapearUsuarioARoomie(usuario: UsuarioCompleto, rating: number): Roomie {
    return {
      id: usuario.id,
      name: `${usuario.nombre} ${usuario.apellido}`.toUpperCase(),
      location: usuario.perfil_roomie?.zona_preferida || 'Ubicación no disponible',
      rating: rating,
      avatar: usuario.foto_principal || 'assets/images/default-avatar.jpg',
      gender: 'sin especificar',
      username: usuario.username,
      edad: usuario.edad,
      presupuesto_min: usuario.perfil_roomie?.presupuesto_min,
      presupuesto_max: usuario.perfil_roomie?.presupuesto_max,
      zona_preferida: usuario.perfil_roomie?.zona_preferida,
      fumador: usuario.perfil_roomie?.fumador,
      mascotas: usuario.perfil_roomie?.mascotas,
      horario_trabajo: usuario.perfil_roomie?.horario_trabajo,
      nivel_limpieza: usuario.perfil_roomie?.nivel_limpieza,
      nivel_ruido: usuario.perfil_roomie?.nivel_ruido,
      sociabilidad: usuario.perfil_roomie?.sociabilidad,
      visitas_frecuentes: usuario.perfil_roomie?.visitas_frecuentes,
      biografia: usuario.perfil_roomie?.biografia,
      buscando_desde: usuario.perfil_roomie?.buscando_desde,
      verificado: usuario.perfil_roomie?.verificado,
      ocupacion: usuario.ocupacion,
      intereses: usuario.perfil_roomie?.intereses || [],
      dealbreakers: usuario.perfil_roomie?.dealbreakers || []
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
    this.filteredRoomies = this.roomies.filter(roomie => {
      // Filtro por término de búsqueda
      const searchLower = this.searchTerm.toLowerCase();
      const matchesSearch = !this.searchTerm || 
        roomie.name.toLowerCase().includes(searchLower) ||
        roomie.location.toLowerCase().includes(searchLower) ||
        roomie.username.toLowerCase().includes(searchLower) ||
        roomie.ocupacion?.toLowerCase().includes(searchLower);

      // Filtro por ubicación
      const matchesLocation = !this.selectedLocation || 
        roomie.location.toLowerCase().includes(this.selectedLocation.toLowerCase());

      // Filtro por calificación
      const matchesRating = roomie.rating >= this.minRating;

      // Filtro por fumador
      const matchesFumador = !this.filtroFumador || 
        (this.filtroFumador === 'si' ? roomie.fumador === true : roomie.fumador === false);

      // Filtro por mascotas
      const matchesMascotas = !this.filtroMascotas || 
        (this.filtroMascotas === 'si' ? roomie.mascotas === true : roomie.mascotas === false);
      
      // Filtro por nivel de limpieza
      const matchesNivelLimpieza = !this.filtroNivelLimpieza || 
        roomie.nivel_limpieza === this.filtroNivelLimpieza;
      
      // Filtro por nivel de ruido
      const matchesNivelRuido = !this.filtroNivelRuido || 
        roomie.nivel_ruido === this.filtroNivelRuido;
      
      // Filtro por sociabilidad
      const matchesSociabilidad = !this.filtroSociabilidad || 
        roomie.sociabilidad === this.filtroSociabilidad;
      
      // Filtro por visitas frecuentes
      const matchesVisitasFrecuentes = !this.filtroVisitasFrecuentes || 
        (this.filtroVisitasFrecuentes === 'si' ? roomie.visitas_frecuentes === true : roomie.visitas_frecuentes === false);
      
      // Filtro por zona preferida
      const matchesZonaPreferida = !this.filtroZonaPreferida || 
        roomie.zona_preferida?.toLowerCase().includes(this.filtroZonaPreferida.toLowerCase());
      
      // Filtro por presupuesto mínimo
      const matchesPresupuestoMin = !this.filtroPresupuestoMin || 
        (roomie.presupuesto_min && roomie.presupuesto_min >= this.filtroPresupuestoMin);
      
      // Filtro por presupuesto máximo
      const matchesPresupuestoMax = !this.filtroPresupuestoMax || 
        (roomie.presupuesto_max && roomie.presupuesto_max <= this.filtroPresupuestoMax);
      
      // Filtro por verificado
      const matchesVerificado = !this.filtroVerificado || 
        (this.filtroVerificado === 'si' ? roomie.verificado === true : roomie.verificado === false);

      return matchesSearch && matchesLocation && matchesRating && matchesFumador && 
             matchesMascotas && matchesNivelLimpieza && matchesNivelRuido &&
             matchesSociabilidad && matchesVisitasFrecuentes && matchesZonaPreferida && 
             matchesPresupuestoMin && matchesPresupuestoMax && matchesVerificado;
    });
  }

  getStars(rating: number): { full: boolean }[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push({ full: i <= Math.floor(rating) });
    }
    return stars;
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

  viewDetails(roomie: Roomie) {
    // Navegar al componente de detalle del roomie
    this.router.navigate(['/detalle-roomie', roomie.id]);
  }
}
