import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class DocumentValidation {

   /**
   * Validação condicional para documento baseada no tipo selecionado
   */
   static documentValidator(documentTypeControl: AbstractControl): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const documentType = documentTypeControl.value.toUpperCase();

      switch (documentType) {
        case 'CPF':
          return DocumentValidation.cpfValidator()(control);
        case 'CNPJ':
          return DocumentValidation.cnpjValidator()(control);
        case 'PASSAPORTE':
          return DocumentValidation.passportValidator()(control);
        case 'RG':
          return DocumentValidation.rgValidator()(control);
        case 'RNE':
          return DocumentValidation.rneValidator()(control);
        default:
          return null; // No validation if documentType is not recognized
      }
    };
  }

  /**
   * Validação de CPF
   */
  static cpfValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const cpf = control.value;
      if (!cpf || cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return { cpfInvalid: true };

      let sum = 0;
      for (let i = 0; i < 9; i++) {
        sum += parseInt(cpf[i]) * (10 - i);
      }
      let firstCheckDigit = (sum * 10) % 11;
      if (firstCheckDigit === 10) firstCheckDigit = 0;
      if (firstCheckDigit !== parseInt(cpf[9])) return { cpfInvalid: true };

      sum = 0;
      for (let i = 0; i < 10; i++) {
        sum += parseInt(cpf[i]) * (11 - i);
      }
      let secondCheckDigit = (sum * 10) % 11;
      if (secondCheckDigit === 10) secondCheckDigit = 0;
      if (secondCheckDigit !== parseInt(cpf[10])) return { cpfInvalid: true };

      return null;
    };
  }

  /**
   * Validação de CNPJ
   */
  static cnpjValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const cnpj = control.value;
      if (!cnpj || cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return { cnpjInvalid: true };

      let size = cnpj.length - 2;
      let numbers = cnpj.substring(0, size);
      const digits = cnpj.substring(size);
      let sum = 0;
      let pos = size - 7;
      for (let i = size; i >= 1; i--) {
        sum += parseInt(numbers[size - i]) * pos--;
        if (pos < 2) pos = 9;
      }
      let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
      if (result !== parseInt(digits[0])) return { cnpjInvalid: true };

      size = size + 1;
      numbers = cnpj.substring(0, size);
      sum = 0;
      pos = size - 7;
      for (let i = size; i >= 1; i--) {
        sum += parseInt(numbers[size - i]) * pos--;
        if (pos < 2) pos = 9;
      }
      result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
      if (result !== parseInt(digits[1])) return { cnpjInvalid: true };

      return null;
    };
  }

  /**
   * Validação de Passaporte
   * Formato: letras seguidas de dígitos (ex.: "AB123456")
   */
  static passportValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const passport = control.value;
      const passportRegex = /^[A-Za-z]{2}[0-9]{6}$/;
      return passportRegex.test(passport) ? null : { passportInvalid: true };
    };
  }

  /**
   * Validação de RG
   * Formato: apenas dígitos, pode ter entre 7 e 9 caracteres
   */
  static rgValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rg = control.value;
      const rgRegex = /^[0-9]{7,9}$/;
      return rgRegex.test(rg) ? null : { rgInvalid: true };
    };
  }

  /**
   * Validação de RNE
   * Formato: apenas dígitos, pode ter entre 8 e 9 caracteres
   * // Verificar se o RNE está no formato correto, com ou sem hífen
   */
  static rneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const rne = control.value;

      // Verificar se o RNE está no formato correto, com ou sem hífen
      const regexSemHifen = /^\d{9}$/;         // Ex: 123456789
      const regexComHifen = /^\d{8}-\d{1}$/;   // Ex: 12345678-9

      // Checar se o RNE é válido em qualquer dos formatos
      const isValid = regexSemHifen.test(rne) || regexComHifen.test(rne);

      // Retornar erro se o formato for inválido
      return isValid ? null : { invalidRNE: true };
    };
  }
}
