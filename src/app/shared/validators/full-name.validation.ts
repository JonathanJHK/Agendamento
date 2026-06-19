import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function fullNameValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null; // Se o valor for nulo ou vazio, não valida
    }

    const words = control.value.trim().split(/\s+/); // Divide o texto em palavras
    const validWords = words.filter((word: string | any[]) => word.length > 1); // Filtra palavras com mais de 1 caractere
    if (validWords.length < 2) {
      return { fullNameInvalid: true }; // Retorna um erro se tiver menos de duas palavras
    }
    return null; // Retorna nulo se a validação for bem-sucedida
  };
}
