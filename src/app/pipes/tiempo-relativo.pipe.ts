import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tiempoRelativo',
  pure: true,
  standalone: true
})
export class TiempoRelativoPipe implements PipeTransform {
  
  transform(fecha: string | Date, actualizacion?: number): string {
    const ahora = new Date();
    const fechaInput = typeof fecha === 'string' ? new Date(fecha) : fecha;
    const diferencia = ahora.getTime() - fechaInput.getTime();
    
    // Calcular unidades de tiempo
    const segundos = Math.floor(diferencia / 1000);
    const minutos = Math.floor(segundos / 60);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);
    const semanas = Math.floor(dias / 7);
    const meses = Math.floor(dias / 30);
    const años = Math.floor(dias / 365);
    
    // Retornar el formato más apropiado
    if (años > 0) {
      return `hace ${años} año${años > 1 ? 's' : ''}`;
    } else if (meses > 0) {
      return `hace ${meses} mes${meses > 1 ? 'es' : ''}`;
    } else if (semanas > 0) {
      return `hace ${semanas} semana${semanas > 1 ? 's' : ''}`;
    } else if (dias > 0) {
      return `hace ${dias} día${dias > 1 ? 's' : ''}`;
    } else if (horas > 0) {
      return `hace ${horas} hora${horas > 1 ? 's' : ''}`;
    } else if (minutos > 0) {
      return `hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    } else if (segundos > 30) {
      return 'hace un momento';
    } else {
      return 'ahora mismo';
    }
  }
}
