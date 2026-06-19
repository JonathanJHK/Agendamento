import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phone',
  standalone: true
})
export class PhonePipe implements PipeTransform {

  transform(phone : string | undefined) : any {
    if (phone) {
      const value = phone.toString().replace(/\D/g, '');

      let phoneFormat = '';

      if (value.length > 12) {
        phoneFormat = value.replace(/(\d{2})?(\d{2})?(\d{5})?(\d{4})/, '+$1 ($2) $3-$4');

      } else if (value.length > 11) {
        phoneFormat = value.replace(/(\d{2})?(\d{2})?(\d{4})?(\d{4})/, '+$1 ($2) $3-$4');

      } else if (value.length > 10) {
        phoneFormat = value.replace(/(\d{2})?(\d{5})?(\d{4})/, '($1) $2-$3');

      } else if (value.length > 9) {
        phoneFormat = value.replace(/(\d{2})?(\d{4})?(\d{4})/, '($1) $2-$3');

      } else if (value.length > 5) {
        phoneFormat = value.replace(/^(\d{2})?(\d{4})?(\d{0,4})/, '($1) $2-$3');

      } else if (value.length > 1) {
        phoneFormat = value.replace(/^(\d{2})?(\d{0,5})/, '($1) $2');
      } else {
        if (phone !== '') { phoneFormat = value.replace(/^(\d*)/, '($1'); }
      }
      return phoneFormat;
    }
  }
}
