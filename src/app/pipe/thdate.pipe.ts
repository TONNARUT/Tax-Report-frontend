import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'tHdate'
})
export class THdatePipe implements PipeTransform {
  transform(value: any, format: string = 'dd/MM/yyyy'): string {
    if (!value) return '';

    const date = new Date(value);
    if (isNaN(date.getTime())) return '';

    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear() + 543;

    return `${day}/${month}/${year}`;
  }
}
