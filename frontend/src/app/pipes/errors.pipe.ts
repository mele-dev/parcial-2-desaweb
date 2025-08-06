import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

@Pipe({
  name: 'errors',
})
export class ErrorsPipe implements PipeTransform {
  transform(value: ValidationErrors | null, ...args: string[]): unknown {
    if (!value) return '';

    if (value['required']) {
      return `El campo es requerido`;
    }

    if (value['minlength']) {
      const requiredLength = value['minlength'].requiredLength;
      return `Debe tener al menos ${requiredLength} caracteres`;
    }

    if (value['maxlength']) {
      const requiredLength = value['maxlength'].requiredLength;
      return `No puede superar los ${requiredLength} caracteres`;
    }

    if (value['email']) {
      return 'Debe ser un email válido';
    }

    if (value['pattern']) {
      return 'Formato inválido';
    }

    if (value['min']) {
      return `Debe ser mayor o igual a ${value['min'].min}`;
    }

    if (value['max']) {
      return `Debe ser menor o igual a ${value['max'].max}`;
    }

    if (value['mismatch']) {
      return 'Las contraseñas no coinciden';
    }

    return 'Error desconocido';
  }
}
