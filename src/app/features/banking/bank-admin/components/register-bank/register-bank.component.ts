import { Component, EventEmitter, inject } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';
import { BANK_DATA } from '../../../../../shared/constants/bank-data.constants';
import { AuthService } from '../../../../../shared/services/auth.service';
import { PaymentService } from '../../../../../shared/services/payment.service';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { Router } from '@angular/router';
import { environment } from '../../../../../../environments/environment';
import { catchError, finalize, of, tap } from 'rxjs';
import { BankOrganization } from '../../../../../core/model/bank.model';

@Component({
  selector: 'app-register-bank',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './register-bank.component.html',
  styleUrl: './register-bank.component.scss',
})
export class RegisterBankComponent {
  protected bank_list = BANK_DATA;

  protected activeStepPanel: number = 0;
  protected loading: boolean = false;
  protected accountNumberMask: string = ''; // Máscara do número da conta
  protected bankHasAgencyDigit: boolean = false; // Verifica se o banco possui dígito na agência

  #authService = inject(AuthService);
  #paymentService = inject(PaymentService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #router = inject(Router);

  protected formBankOrganization = this.#formBuilderService.group({
    id: [environment.organizationId, Validators.required],
    accountHolderName: ['', Validators.required],
    accountType: ['Corrente', Validators.required],
    bankName: ['', Validators.required],
    accountNumber: [
      { value: '', disabled: true },
      [Validators.required, Validators.minLength(5)],
    ],
    branchCode: [
      { value: '', disabled: true },
      [Validators.required, Validators.minLength(3)],
    ],
    swiftCode: [{ value: '', disabled: true }],
    active: [true, Validators.required],
  });

  ngOnInit() {
    this._fetchBank();
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formBankOrganization!.controls;
  }

  private _fetchBank(): void {
    this.#spinner.show('spinnerFullScreen');
    this.#paymentService
      .getBankOrganization(environment.organizationId)
      .pipe(
        tap((bankOrganization) => {
          this._setBankForm(bankOrganization);
          this.activeStepPanel = 1;
          this.#logger.info(
            'ViewBankComponent: ',
            'Bank loaded\n',
            bankOrganization
          );
        }),
        catchError((error) => {
          this.#logger.error('ViewBankComponent: ', 'Bank not found\n', error);
          return of();
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  private _setBankForm(bankData: BankOrganization): void {
    this._updateAgencyValidation(bankData.bankName);
    this.formBankOrganization.patchValue({
      accountHolderName: bankData.accountHolderName,
      accountType: bankData.accountType,
      bankName: bankData.bankName,
      accountNumber: bankData.accountNumber,
      branchCode: bankData.branchCode,
      swiftCode: bankData.swiftCode,
      active: bankData.active,
    });
  }

  protected onBankChange(event: any) {
    const selectedBank = event.value;
    this._updateAgencyValidation(selectedBank);
  }

  /**
   * Função para atualizar a validação da agência com base no banco selecionado.
   *
   * @param selectedBank - O nome do banco selecionado.
   */
  // Função para atualizar a validação da agência com base no banco selecionado
  private _updateAgencyValidation(selectedBank: string) {
    const bankData = BANK_DATA.find((bank) => bank.bank === selectedBank);

    // Limpa os valores do formulário.
    this.formBankOrganization.patchValue({
      branchCode: '',
      swiftCode: '',
      accountNumber: '',
    });

    if (bankData) {
      // Recupera a configuração do banco.
      const hasAgencyDigit = bankData.rules.agencyHasDigit;
      this.accountNumberMask = bankData.rules.accountFormat;
      this.bankHasAgencyDigit = hasAgencyDigit;

      // Atualiza validações conforme a presença do dígito da agência
      const swiftCodeControl = this.formBankOrganization.get('swiftCode');
      if (hasAgencyDigit) {
        // Se o banco exigir dígito, adicione o Validators.required
        swiftCodeControl?.setValidators([Validators.required]);
      } else {
        // Se não exigir dígito, remova a validação required
        swiftCodeControl?.clearValidators();
      }
      this._activateBankFields();
      // Atualize o estado do controle
      swiftCodeControl?.updateValueAndValidity();
    }
  }

  protected inputMaskTransformFn = (value: unknown): string => {
    if (typeof value === 'string' && this.accountNumberMask === '0*-0') {
      const cleanedValue = value.replace(/\D/g, '');

      // Verifica se há mais de um dígito.
      if (cleanedValue.length > 1) {
        // Se houver, formata a string para adicionar o hífen antes do último dígito.
        return cleanedValue.slice(0, -1) + '-' + cleanedValue.slice(-1);
      } else {
        // Se for apenas um dígito, não adiciona hífen.
        return cleanedValue;
      }
    } else {
      return String(value);
    }
  };

  /**
   * Função para ativar os campos de agência, conta e código swift no formulário
   * após o usuário selecionar um banco.
   */
  private _activateBankFields() {
    this.formBankOrganization.get('branchCode')?.enable();
    this.formBankOrganization.get('accountNumber')?.enable();
    this.formBankOrganization.get('swiftCode')?.enable();
  }

  private _resetForm() {
    this.formBankOrganization.patchValue({
      accountHolderName: '',
      accountType: 'Corrente',
      bankName: '',
      accountNumber: '',
      branchCode: '',
      swiftCode: '',
    });
  }

  protected registerAndProceed(stepperNextCallback: EventEmitter<void>): void {
    if (this.formBankOrganization.valid) {
      // Se o formulário estiver válido, avança para o próximo passo
      this.onSubmitBankOrganization(stepperNextCallback);
    } else {
      // Marcar campos inválidos como "touched" para exibir mensagens de erro
      this.formBankOrganization.markAllAsTouched();
    }
  }

  protected onSubmitBankOrganization(stepperNextCallback?: EventEmitter<void>) {
    this.loading = true;
    this.#paymentService
      .saveBankOrganization(this.formBankOrganization.getRawValue())
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (response) => {
          this._resetForm();
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Dados bancários salvos com sucesso!',
          });
          this.#logger.info(
            'RegisterBankComponent: ',
            'Save Bank Admin\n',
            response
          );
          stepperNextCallback?.emit();
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Erro ao cadastrar os dados bancários. Verifique se os dados foram informados corretamente ou se já possui um cadastro bancário.',
          });
          this.#logger.error(
            'RegisterBankComponent: ',
            'Save Bank Admin\n',
            error
          );
        },
      });
  }

  protected onSubmitVerifyBankOrganization(
    stepperNextCallback?: EventEmitter<void>
  ): void {
    this.loading = true;
    this.#paymentService
      .verifyBankOrganization(this.formBankOrganization.getRawValue())
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (response) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Dados bancários verificados com sucesso!',
          });
          this.#logger.info(
            'BankOrganizationComponent: ',
            'Verify Bank Organization\n',
            response
          );
          stepperNextCallback?.emit();
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Erro ao verificar os dados bancários. Verifique se os dados foram informados corretamente.',
          });
          this.#logger.error(
            'BankOrganizationComponent: ',
            'Verify Bank Organization\n',
            error
          );
        },
      });
  }
}
