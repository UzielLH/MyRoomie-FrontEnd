import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import mapboxgl from '../../utils/mapbox-token';
import { PropiedadService, Propiedad } from '../../services/propiedad.service';

interface Place {
  id: number;
  name: string;
  address: string;
  category: string;
  rating: number;
  coordinates: [number, number];
  image: string;
  description?: string;
  precio?: string;
  tipo?: string;
  habitaciones?: number;
  arrendador?: {
    id: number;
    nombre: string;
    username: string;
    promedio_calificacion?: number;
    total_reviews?: number;
  };
}

@Component({
  selector: 'app-lugares',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lugares.html',
  styleUrls: ['./lugares.css']
})
export class Lugares implements OnInit, AfterViewInit, OnDestroy {
  public Math = Math;
  mapa!: mapboxgl.Map;

  // Propiedades para manejo de rutas
  rutaActiva = false;
  userLocation: [number, number] | null = null;
  routeMarkers: mapboxgl.Marker[] = [];
  routeLayer: any = null;

  // Mejoras de vista por defecto
  private readonly defaultCenter: [number, number] = [-96.7434342, 17.0588186];
  private readonly defaultZoom = 13;
  private readonly defaultPitch = 50;
  private readonly defaultBearing = -17.6;

  private geolocateControl?: mapboxgl.GeolocateControl;

  // Nueva propiedad para el lugar seleccionado
  selectedPlace: Place | null = null;

  // Propiedades cargadas del backend
  propiedadesBackend: Propiedad[] = [];
  cargandoPropiedades = true;

  // Lista de lugares - se carga desde el backend
  places: Place[] = [];
  filteredPlaces: Place[] = [];
  searchTerm = '';

  private markersById = new Map<number, mapboxgl.Marker>();
  private popupsById = new Map<number, mapboxgl.Popup>();

  constructor(private propiedadService: PropiedadService, private router: Router) {}

  ngOnInit(): void {
    console.log('Inicializando mapa...');
    this.cargarPropiedades();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.mapa) {
      this.mapa.remove();
    }
    this.routeMarkers.forEach(marker => marker.remove());
    this.routeMarkers = [];
  }

  // Inicializar el mapa con mejoras visuales
  initMap(): void {
    this.mapa = new mapboxgl.Map({
      container: 'mapa',
      style: 'mapbox://styles/mapbox/outdoors-v12',
      center: this.defaultCenter,
      zoom: this.defaultZoom,
      pitch: this.defaultPitch,
      bearing: this.defaultBearing,
      attributionControl: false,
      antialias: true
    });

    // Controles
    this.mapa.addControl(new mapboxgl.AttributionControl({ compact: true }), 'top-right');
    this.mapa.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), 'top-right');
    this.mapa.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    this.geolocateControl = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true
    });
    this.mapa.addControl(this.geolocateControl, 'top-right');
    this.mapa.addControl(new mapboxgl.ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-left');

    this.mapa.on('load', () => {
      console.log('Mapa cargado correctamente');

      // Terreno (DEM) para relieve
      if (!this.mapa.getSource('mapbox-dem')) {
        this.mapa.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14
        } as any);
        this.mapa.setTerrain({ source: 'mapbox-dem', exaggeration: 1.2 } as any);
      }

      // Cielo
      if (!this.mapa.getLayer('sky')) {
        this.mapa.addLayer({
          id: 'sky',
          type: 'sky',
          paint: {
            'sky-type': 'atmosphere',
            'sky-atmosphere-sun': [0.0, 0.0],
            'sky-atmosphere-sun-intensity': 12
          }
        } as any);
      }

      // Edificios 3D
      const layers = this.mapa.getStyle().layers || [];
      const labelLayerId = layers.find(
        (l: any) => l.type === 'symbol' && l.layout && l.layout['text-field']
      )?.id;

      if (!this.mapa.getLayer('3d-buildings')) {
        this.mapa.addLayer(
          {
            id: '3d-buildings',
            source: 'composite',
            'source-layer': 'building',
            filter: ['==', 'extrude', 'true'],
            type: 'fill-extrusion',
            minzoom: 12,
            paint: {
              'fill-extrusion-color': '#d1d5db',
              'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'],
                12, 0,
                16, ['get', 'height']
              ],
              'fill-extrusion-base': ['get', 'min_height'],
              'fill-extrusion-opacity': 0.7
            }
          } as any,
          labelLayerId
        );
      }

      // Marcadores de los lugares
      this.addPlaceMarkers();

      setTimeout(() => this.mapa.resize(), 200);
    });
  }

  // Método para cargar propiedades del backend
  cargarPropiedades(): void {
    this.cargandoPropiedades = true;
    this.propiedadService.getPropiedadesDisponibles().subscribe({
      next: (propiedades) => {
        console.log('Propiedades cargadas:', propiedades);
        this.propiedadesBackend = propiedades;
        
        // Convertir propiedades del backend a formato Place
        const propiedadesConCoordenadas = propiedades.filter(p => 
          p.latitud && p.longitud && 
          parseFloat(p.latitud) !== 0 && 
          parseFloat(p.longitud) !== 0
        );

        const placesFromBackend: Place[] = propiedadesConCoordenadas.map(prop => ({
          id: prop.id,
          name: prop.titulo,
          address: `${prop.direccion}, ${prop.ciudad}`,
          category: this.getCategoriaPropiedad(prop.tipo),
          rating: this.getArrendadorRating((prop as any).arrendador_info),
          coordinates: [parseFloat(prop.longitud!), parseFloat(prop.latitud!)],
          image: prop.fotos && prop.fotos.length > 0 
            ? prop.fotos.find(f => f.principal)?.imagen || prop.fotos[0].imagen
            : 'https://imgs.search.brave.com/_P-lWzE9st9gz1OY75ww4PgXSLJXPB30AKvi3VAOEzM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdDQu/ZGVwb3NpdHBob3Rv/cy5jb20vMTQ5NTM4/NTIvMjI3NzIvdi80/NTAvZGVwb3NpdHBo/b3Rvc18yMjc3MjQ5/OTItc3RvY2staWxs/dXN0cmF0aW9uLWlt/YWdlLWF2YWlsYWJs/ZS1pY29uLWZsYXQt/dmVjdG9yLmpwZw',
          description: prop.descripcion,
          precio: `$${parseFloat(prop.precio_mensual).toLocaleString('es-MX')}/mes`,
          tipo: prop.tipo,
          habitaciones: prop.habitaciones_disponibles,
          arrendador: (prop as any).arrendador_info
        }));

        if (placesFromBackend.length > 0) {
          this.places = placesFromBackend;
        } else {
          console.warn('No hay propiedades con coordenadas válidas');
        }
        
        this.filteredPlaces = [...this.places];
        this.cargandoPropiedades = false;

        // Actualizar marcadores si el mapa ya está cargado
        if (this.mapa && this.mapa.loaded()) {
          this.addPlaceMarkers();
        }
      },
      error: (error) => {
        console.error('Error al cargar propiedades:', error);
        this.cargandoPropiedades = false;
      }
    });
  }

  // Helper para obtener categoría según tipo de propiedad
  getCategoriaPropiedad(tipo: string): string {
    const categorias: { [key: string]: string} = {
      'cuarto': 'Habitación',
      'departamento': 'Departamento',
      'casa': 'Casa'
    };
    return categorias[tipo] || 'Propiedad';
  }

  // Helper para obtener rating del arrendador
  getArrendadorRating(arrendadorInfo: any): number {
    if (!arrendadorInfo || !arrendadorInfo.promedio_calificacion) {
      return 0; // Sin calificaciones aún
    }
    return Math.round(arrendadorInfo.promedio_calificacion * 10) / 10; // Redondear a 1 decimal
  }

  private addPlaceMarkers(): void {
    this.markersById.forEach(m => m.remove());
    this.markersById.clear();
    this.popupsById.clear();

    this.places.forEach(place => {
      const el = document.createElement('div');
      el.className = 'custom-marker';
      el.innerHTML = `
        <div class="marker-content" aria-label="${place.name}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/>
          </svg>
        </div>`;

      const popup = new mapboxgl.Popup({ offset: 18, closeButton: true }).setHTML(
        `<div class="popup-content">
          <h4>${place.name}</h4>
          <p>${place.address}</p>
          ${place.precio ? `<div class="popup-price">${place.precio}</div>` : ''}
          ${place.tipo ? `<div class="popup-tipo">${place.category} - ${place.habitaciones} hab.</div>` : ''}
          ${place.arrendador ? `
            <div class="popup-arrendador">
              <strong>Arrendador:</strong> ${place.arrendador.nombre}
            </div>
            <div class="popup-rating">
              ${place.rating > 0 
                ? `★ ${place.rating}/5 (${place.arrendador.total_reviews || 0} reseñas del arrendador)`
                : `Sin calificaciones del arrendador aún`
              }
            </div>` 
            : '<div class="popup-rating">Sin información del arrendador</div>'
          }
          <div class="popup-actions">
            <button class="nav-button google-maps" onclick="window.openGoogleMaps(${place.coordinates[1]}, ${place.coordinates[0]}, '${place.name.replace(/'/g, "\\'")}')">
              📍 Google Maps
            </button>
            <button class="nav-button waze" onclick="window.openWaze(${place.coordinates[1]}, ${place.coordinates[0]})">
              🚗 Waze
            </button>
            <button class="nav-button apple-maps" onclick="window.openAppleMaps(${place.coordinates[1]}, ${place.coordinates[0]}, '${place.name.replace(/'/g, "\\'")}')">
              🍎 Apple Maps
            </button>
          </div>
        </div>`
      );

      const marker = new mapboxgl.Marker(el)
        .setLngLat(place.coordinates)
        .setPopup(popup)
        .addTo(this.mapa);

      el.addEventListener('click', () => this.selectPlace(place));

      this.markersById.set(place.id, marker);
      this.popupsById.set(place.id, popup);
    });

    this.setupNavigationFunctions();
  }

  resetView(): void {
    if (!this.mapa) return;
    this.mapa.flyTo({
      center: this.defaultCenter,
      zoom: this.defaultZoom,
      pitch: this.defaultPitch,
      bearing: this.defaultBearing,
      essential: true
    });
  }

  goToMyLocation(): void {
    if (this.geolocateControl) {
      this.geolocateControl.trigger();
      return;
    }
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];
        this.userLocation = coords;
        this.mapa?.flyTo({ center: coords, zoom: 16, pitch: 60, essential: true });
      },
      (err) => console.warn('No se pudo obtener ubicación', err),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  clearRoute(): void {
    if (!this.mapa) return;
    const routeLayerId = 'route';
    try {
      if (this.mapa.getLayer(routeLayerId)) this.mapa.removeLayer(routeLayerId);
      if (this.mapa.getSource(routeLayerId)) this.mapa.removeSource(routeLayerId);
    } catch {
    }
    this.routeMarkers.forEach(m => m.remove());
    this.routeMarkers = [];
    this.rutaActiva = false;
  }

  filterPlaces(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredPlaces = !term
      ? [...this.places]
      : this.places.filter(p =>
          p.name.toLowerCase().includes(term) ||
          p.address.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
        );
  }

  selectPlace(place: Place): void {
    if (!this.mapa) return;
    this.selectedPlace = place;
    this.mapa.flyTo({
      center: place.coordinates,
      zoom: 16,
      pitch: 55,
      bearing: this.defaultBearing,
      essential: true
    });

    const popup = this.popupsById.get(place.id);
    const marker = this.markersById.get(place.id);
    if (marker && popup) {
      marker.setPopup(popup);
      popup.addTo(this.mapa);
    }
  }

  private setupNavigationFunctions(): void {
    (window as any).openGoogleMaps = this.openGoogleMaps.bind(this);
    (window as any).openWaze = this.openWaze.bind(this);
    (window as any).openAppleMaps = this.openAppleMaps.bind(this);
  }

  openGoogleMaps(lat: number, lng: number, placeName?: string): void {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      window.open(`google.navigation:q=${lat},${lng}`, '_system');
      setTimeout(() => {
        window.open(`https://maps.google.com/maps?q=${lat},${lng}&navigate=yes`, '_blank');
      }, 500);
    } else {
      const url = placeName 
        ? `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&ll=${lat},${lng}`
        : `https://maps.google.com/maps?q=${lat},${lng}`;
      window.open(url, '_blank');
    }
  }

  openWaze(lat: number, lng: number): void {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      window.open(`waze://?ll=${lat},${lng}&navigate=yes`, '_system');
      setTimeout(() => {
        window.open(`https://waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`, '_blank');
      }, 500);
    } else {
      window.open(`https://waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`, '_blank');
    }
  }

  openAppleMaps(lat: number, lng: number, placeName?: string): void {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (isIOS) {
      const url = placeName 
        ? `maps://maps.apple.com/?q=${encodeURIComponent(placeName)}&ll=${lat},${lng}`
        : `maps://maps.apple.com/?ll=${lat},${lng}`;
      window.open(url, '_system');
    } else {
      this.openGoogleMaps(lat, lng, placeName);
    }
  }

  openNavigationOptions(place: Place): void {
    this.selectedPlace = place;
    
    const modal = document.createElement('div');
    modal.className = 'navigation-modal';
    modal.innerHTML = `
      <div class="navigation-modal-content">
        <div class="navigation-modal-header">
          <h3>Navegar a ${place.name}</h3>
          <button class="close-modal" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="navigation-options">
          <button class="nav-option google-maps" onclick="window.openGoogleMaps(${place.coordinates[1]}, ${place.coordinates[0]}, '${place.name.replace(/'/g, "\\'")}'); this.parentElement.parentElement.parentElement.remove();">
            <span class="nav-icon">📍</span>
            <span class="nav-text">Google Maps</span>
          </button>
          <button class="nav-option waze" onclick="window.openWaze(${place.coordinates[1]}, ${place.coordinates[0]}); this.parentElement.parentElement.parentElement.remove();">
            <span class="nav-icon">🚗</span>
            <span class="nav-text">Waze</span>
          </button>
          <button class="nav-option apple-maps" onclick="window.openAppleMaps(${place.coordinates[1]}, ${place.coordinates[0]}, '${place.name.replace(/'/g, "\\'")}'); this.parentElement.parentElement.parentElement.remove();">
            <span class="nav-icon">🍎</span>
            <span class="nav-text">Apple Maps</span>
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  navigateToPlace(place: Place): void {
    if (!navigator.geolocation) {
      this.openNavigationOptions(place);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        this.userLocation = [userLng, userLat];
        this.openGoogleMapsWithRoute(userLat, userLng, place);
      },
      (error) => {
        console.warn('No se pudo obtener la ubicación:', error);
        this.openNavigationOptions(place);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
    );
  }

  private openGoogleMapsWithRoute(fromLat: number, fromLng: number, toPlace: Place): void {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      window.open(`google.navigation:q=${toPlace.coordinates[1]},${toPlace.coordinates[0]}`, '_system');
      setTimeout(() => {
        window.open(`https://maps.google.com/maps?saddr=${fromLat},${fromLng}&daddr=${toPlace.coordinates[1]},${toPlace.coordinates[0]}&dirflg=d`, '_blank');
      }, 500);
    } else {
      window.open(`https://maps.google.com/maps?saddr=${fromLat},${fromLng}&daddr=${toPlace.coordinates[1]},${toPlace.coordinates[0]}&dirflg=d`, '_blank');
    }
  }

  verPerfilArrendador(place: Place, event: Event): void {
    event.stopPropagation();
    if (place.arrendador) {
      // Navegar al detalle del arrendador usando el id
      this.router.navigate(['/detalle-arrendador', place.arrendador.id]);
    }
  }

  verPropiedad(place: Place, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/propiedad', place.id]);
  }
}
