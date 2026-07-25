import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PropiedadService, Propiedad } from '../../services/propiedad.service';
import { PerfilService, UsuarioCompleto } from '../../services/perfil.service';
import { CommonModule } from '@angular/common';
import { ModalSolicitudRentaComponent } from '../../components/solicitud-renta/modal-solicitud-renta/modal-solicitud-renta.component';

@Component({
  selector: 'app-detalle-propiedad',
  standalone: true,
  imports: [CommonModule, ModalSolicitudRentaComponent],
  templateUrl: './detalle-propiedad.component.html',
  styleUrls: ['./detalle-propiedad.component.css']
})
export class DetallePropiedadComponent implements OnInit {
  propiedad: Propiedad | null = null;
  arrendadorCompleto: UsuarioCompleto | null = null;
  cargando = true;
  errorMessage: string | null = null;
  mostrarModal = false;

  // Galería de fotos
  fotoActualIndex = 0;
  mostrarModalGaleria = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propiedadService: PropiedadService,
    private perfilService: PerfilService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.propiedadService.getPropiedadById(+id).subscribe({
        next: (data) => {
          this.propiedad = data;
          if (data.arrendador) {
            this.perfilService.getPerfilById(data.arrendador as number).subscribe({
              next: (arrendadorData) => {
                this.arrendadorCompleto = arrendadorData;
                this.cargando = false;
              },
              error: () => {
                this.errorMessage = 'No se pudo cargar la información del arrendador.';
                this.cargando = false;
              }
            });
          } else {
            this.cargando = false;
          }
        },
        error: (err) => {
          this.errorMessage = 'No se pudo cargar la propiedad. Por favor, intente de nuevo más tarde.';
          this.cargando = false;
        }
      });
    } else {
      this.errorMessage = 'No se proporcionó un ID de propiedad.';
      this.cargando = false;
    }
  }

  volver(): void {
    this.router.navigate(['/lugares']);
  }

  solicitarRenta(): void {
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  onSolicitudEnviada(): void {
    console.log('¡Solicitud enviada con éxito!');
    this.cerrarModal();
    // Opcional: mostrar un mensaje de confirmación en la UI
  }

  // ===== MÉTODOS PARA GALERÍA =====

  get fotoActual(): string {
    if (!this.propiedad?.fotos || this.propiedad.fotos.length === 0) {
      return 'assets/FondoV1.png';
    }
    return this.propiedad.fotos[this.fotoActualIndex]?.imagen || 'assets/FondoV1.png';
  }

  get totalFotos(): number {
    return this.propiedad?.fotos?.length || 0;
  }

  seleccionarFoto(index: number): void {
    if (this.propiedad?.fotos && index >= 0 && index < this.propiedad.fotos.length) {
      this.fotoActualIndex = index;
    }
  }

  fotoAnterior(): void {
    if (this.propiedad?.fotos && this.propiedad.fotos.length > 0) {
      this.fotoActualIndex = this.fotoActualIndex > 0 
        ? this.fotoActualIndex - 1 
        : this.propiedad.fotos.length - 1;
    }
  }

  fotoSiguiente(): void {
    if (this.propiedad?.fotos && this.propiedad.fotos.length > 0) {
      this.fotoActualIndex = this.fotoActualIndex < this.propiedad.fotos.length - 1 
        ? this.fotoActualIndex + 1 
        : 0;
    }
  }

  abrirModalGaleria(): void {
    this.mostrarModalGaleria = true;
  }

  cerrarModalGaleria(): void {
    this.mostrarModalGaleria = false;
  }
}
