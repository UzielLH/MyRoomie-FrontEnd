import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListaSolicitudesRoomieComponent } from '../../components/solicitud-renta/lista-solicitudes-roomie/lista-solicitudes-roomie.component';

@Component({
  selector: 'app-mis-solicitudes-page',
  standalone: true,
  imports: [CommonModule, ListaSolicitudesRoomieComponent],
  template: `
    <div class="page-container">
      <app-lista-solicitudes-roomie></app-lista-solicitudes-roomie>
    </div>
  `,
  styles: [`
    .page-container {
      padding: 20px;
    }
  `]
})
export class MisSolicitudesPageComponent {}
