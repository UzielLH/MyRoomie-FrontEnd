import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PerfilService, PerfilArrendador, UsuarioCompleto } from '../../services/perfil.service';

@Component({
  selector: 'app-editar-perfil-arrendador',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editar-perfil-arrendador.html',
  styleUrl: './editar-perfil-arrendador.css'
})
export class EditarPerfilArrendador implements OnInit {
  cargando = true;
  guardando = false;
  usuario: UsuarioCompleto | null = null;
  
  // Datos básicos del usuario
  datosBasicos = {
    nombre: '',
    apellido: '',
    telefono: '',
    ocupacion: '',
    descripcion: ''
  };
  
  // Formulario del perfil
  perfil: Partial<PerfilArrendador> = {
    tipo_arrendador: 'propietario',
    preferencia_genero: 'sin_preferencia',
    edad_minima_inquilino: null,
    edad_maxima_inquilino: null,
    permite_mascotas: false,
    permite_fumadores: false,
    permite_visitas: true,
    permite_parejas: false,
    horario_silencio: '',
    internet_incluido: false,
    servicios_incluidos: false,
    limpieza_incluida: false,
    disponibilidad_comunicacion: '',
    nivel_involvement: 'presente',
    flexible_en_reglas: 'flexible',
    politica_deposito: '',
    politica_mantenimiento: '',
    politica_visitas_inspeccion: '',
    expectativas_inquilino: '',
    valores_importantes: '',
    dealbreakers_arrendador: '',
    estilo_resolucion_conflictos: 'mediador',
    preferencia_duracion_contrato: 'sin_preferencia',
    biografia: '',
    tiempo_respuesta_promedio: ''
  };

  constructor(
    private perfilService: PerfilService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarPerfil();
  }
  cargarPerfil(): void {
    this.cargando = true;
    this.perfilService.getPerfilCompleto().subscribe({
      next: (usuario) => {
        this.usuario = usuario;
        
        // Cargar datos básicos
        this.datosBasicos = {
          nombre: usuario.nombre || '',
          apellido: usuario.apellido || '',
          telefono: usuario.telefono || '',
          ocupacion: usuario.ocupacion || '',
          descripcion: usuario.descripcion || ''
        };
        
        // Cargar datos del perfil de arrendador
        if (usuario.perfil_arrendador) {
          this.perfil = { ...usuario.perfil_arrendador };
        }
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar perfil:', error);
        alert('Error al cargar el perfil');
        this.cargando = false;
      }
    });
  }

  guardarPerfil(): void {
    this.guardando = true;
    
    // Primero actualizar datos básicos del usuario
    this.perfilService.actualizarDatosBasicos(this.datosBasicos).subscribe({
      next: () => {
        // Luego actualizar perfil de arrendador
        this.perfilService.actualizarPerfilArrendador(this.perfil).subscribe({
          next: (perfilActualizado) => {
            this.guardando = false;
            alert('Perfil actualizado exitosamente');
            this.router.navigate(['/perfilArrendador']);
          },
          error: (error) => {
            console.error('Error al guardar perfil de arrendador:', error);
            this.guardando = false;
            alert('Error al guardar el perfil de arrendador. Por favor intenta de nuevo.');
          }
        });
      },
      error: (error) => {
        console.error('Error al guardar datos básicos:', error);
        this.guardando = false;
        alert('Error al guardar los datos básicos. Por favor intenta de nuevo.');
      }
    });
  }

  cancelar(): void {
    if (confirm('¿Estás seguro de que quieres cancelar? Los cambios no guardados se perderán.')) {
      this.router.navigate(['/perfilArrendador']);
    }
  }
}
