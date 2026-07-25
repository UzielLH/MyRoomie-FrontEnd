import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PerfilArrendador } from '../../services/perfil.service';

@Component({
  selector: 'app-perfil-arrendador-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil-arrendador-form.html',
  styleUrl: './perfil-arrendador-form.css'
})
export class PerfilArrendadorFormComponent implements OnInit {
  @Input() perfilArrendador: PerfilArrendador | null = null;
  @Output() guardar = new EventEmitter<Partial<PerfilArrendador>>();
  @Output() cancelar = new EventEmitter<void>();

  guardando = false;
  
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

  ngOnInit(): void {
    if (this.perfilArrendador) {
      this.cargarDatos();
    }
  }

  cargarDatos(): void {
    this.perfil = { ...this.perfilArrendador! };
  }

  onSubmit(): void {
    this.guardar.emit(this.perfil);
  }

  onCancelar(): void {
    this.cancelar.emit();
  }
}
