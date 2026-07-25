import { Component, Input, Output, EventEmitter, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Propiedad } from '../../services/propiedad.service';
import mapboxgl from '../../utils/mapbox-token';
import Swal from 'sweetalert2';

export interface NuevaPropiedad {
  titulo: string;
  descripcion: string;
  direccion: string;
  ciudad: string;
  latitud: number | null;
  longitud: number | null;
  precio_mensual: string;
  habitaciones_disponibles: number;
  tipo: 'cuarto' | 'departamento' | 'casa';
  amueblado: boolean;
  mascotas_permitidas: boolean;
  fumadores_permitidos: boolean;
  servicios: string;
  fecha_disponibilidad: string;
}

@Component({
  selector: 'app-gestion-propiedades',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-propiedades.html',
  styleUrl: './gestion-propiedades.css'
})
export class GestionPropiedadesComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() propiedades: Propiedad[] = [];
  @Output() publicar = new EventEmitter<{ propiedad: NuevaPropiedad; fotos: File[] }>();
  @Output() eliminar = new EventEmitter<number>();
  @Output() gestionarPropiedad = new EventEmitter<number>();
  @Output() toggleDisponibilidad = new EventEmitter<Propiedad>();

  mostrarFormulario = false;
  mapa?: mapboxgl.Map;
  marcadorPropiedad?: mapboxgl.Marker;
  mapaInicializado = false;
  
  fotosSeleccionadas: File[] = [];
  fotosPreview: { file: File; url: string; esPrincipal: boolean }[] = [];

  nuevaPropiedad: NuevaPropiedad = {
    titulo: '',
    descripcion: '',
    direccion: '',
    ciudad: '',
    latitud: null,
    longitud: null,
    precio_mensual: '',
    habitaciones_disponibles: 1,
    tipo: 'cuarto',
    amueblado: false,
    mascotas_permitidas: false,
    fumadores_permitidos: false,
    servicios: '',
    fecha_disponibilidad: ''
  };

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    if (this.mapa) {
      this.mapa.remove();
    }
  }

  toggleFormulario(): void {
    this.mostrarFormulario = !this.mostrarFormulario;
    if (this.mostrarFormulario) {
      setTimeout(() => this.inicializarMapa(), 100);
    }
  }

  inicializarMapa(): void {
    if (this.mapaInicializado || !this.mostrarFormulario) return;

    const mapContainer = document.getElementById('mapa-propiedad');
    if (!mapContainer) return;

    // Coordenadas por defecto cambiadas a Oaxaca de Juárez (antes: Celaya [-100.816, 20.521])
    const defaultCoords: [number, number] = [-96.7266, 17.0732];

    this.mapa = new mapboxgl.Map({
      container: 'mapa-propiedad',
      style: 'mapbox://styles/mapbox/streets-v12',
      center: defaultCoords,
      zoom: 12
    });

    this.marcadorPropiedad = new mapboxgl.Marker({ draggable: true })
      .setLngLat(defaultCoords)
      .addTo(this.mapa);

    this.marcadorPropiedad.on('dragend', () => {
      const lngLat = this.marcadorPropiedad!.getLngLat();
      this.nuevaPropiedad.longitud = lngLat.lng;
      this.nuevaPropiedad.latitud = lngLat.lat;
    });

    this.mapaInicializado = true;
  }

  centrarMapaEnCiudad(): void {
    if (!this.nuevaPropiedad.ciudad || !this.mapa) return;
    
    const coordenadasCiudades: { [key: string]: [number, number] } = {
      'oaxaca de juarez': [-96.7266, 17.0732]
    };

    const ciudad = this.nuevaPropiedad.ciudad.toLowerCase();
    const coords = coordenadasCiudades[ciudad];
    
    if (coords && this.mapa && this.marcadorPropiedad) {
      this.mapa.flyTo({ center: coords, zoom: 12 });
      this.marcadorPropiedad.setLngLat(coords);
      this.nuevaPropiedad.longitud = coords[0];
      this.nuevaPropiedad.latitud = coords[1];
    }
  }

  onFotosSeleccionadas(event: any): void {
    const files = event.target.files;
    if (!files) return;

    for (let file of files) {
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: 'warning',
          title: 'Archivo muy grande',
          text: `La foto ${file.name} excede el tamaño máximo de 5MB`,
          confirmButtonColor: '#FF7F50'
        });
        continue;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.fotosPreview.push({
          file: file,
          url: e.target.result,
          esPrincipal: this.fotosPreview.length === 0
        });
      };
      reader.readAsDataURL(file);
      this.fotosSeleccionadas.push(file);
    }
  }

  marcarComoPrincipal(index: number): void {
    this.fotosPreview.forEach((foto, i) => {
      foto.esPrincipal = i === index;
    });
  }

  eliminarFoto(index: number): void {
    this.fotosPreview.splice(index, 1);
    this.fotosSeleccionadas.splice(index, 1);
  }

  onSubmit(): void {
    if (!this.validarFormulario()) return;

    this.publicar.emit({
      propiedad: this.nuevaPropiedad,
      fotos: this.fotosSeleccionadas
    });

    this.resetFormulario();
  }

  validarFormulario(): boolean {
    if (!this.nuevaPropiedad.titulo || !this.nuevaPropiedad.descripcion) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Título y descripción son obligatorios',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }
    if (!this.nuevaPropiedad.ciudad || !this.nuevaPropiedad.direccion) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Ciudad y dirección son obligatorias',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }
    if (!this.nuevaPropiedad.latitud || !this.nuevaPropiedad.longitud) {
      Swal.fire({
        icon: 'warning',
        title: 'Ubicación requerida',
        text: 'Debe seleccionar la ubicación en el mapa arrastrando el marcador',
        confirmButtonColor: '#FF7F50'
      });
      return false;
    }
    return true;
  }

  resetFormulario(): void {
    this.nuevaPropiedad = {
      titulo: '',
      descripcion: '',
      direccion: '',
      ciudad: '',
      latitud: null,
      longitud: null,
      precio_mensual: '',
      habitaciones_disponibles: 1,
      tipo: 'cuarto',
      amueblado: false,
      mascotas_permitidas: false,
      fumadores_permitidos: false,
      servicios: '',
      fecha_disponibilidad: ''
    };
    this.fotosSeleccionadas = [];
    this.fotosPreview = [];
    this.mostrarFormulario = false;
  }

  onEliminar(id: number): void {
    Swal.fire({
      title: '¿Eliminar propiedad?',
      text: '¿Estás seguro de que quieres eliminar esta propiedad? Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#FF5B4B',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.eliminar.emit(id);
      }
    });
  }

  onGestionarPropiedad(id: number): void {
    console.log('📤 Emitiendo evento gestionarPropiedad para ID:', id);
    this.gestionarPropiedad.emit(id);
  }

  onToggleDisponibilidad(propiedad: Propiedad): void {
    const accion = propiedad.disponible ? 'pausar' : 'activar';
    const titulo = propiedad.disponible ? '¿Pausar publicación?' : '¿Activar publicación?';
    const mensaje = propiedad.disponible 
      ? 'Los usuarios no podrán ver esta propiedad en búsquedas.'
      : 'La propiedad volverá a aparecer en búsquedas.';
    
    Swal.fire({
      title: titulo,
      text: mensaje,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: propiedad.disponible ? '#FFB347' : '#4CAF50',
      cancelButtonColor: '#6c757d',
      confirmButtonText: propiedad.disponible ? 'Sí, pausar' : 'Sí, activar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        console.log(`🔄 ${accion} propiedad:`, propiedad.titulo);
        this.toggleDisponibilidad.emit(propiedad);
      }
    });
  }
}
