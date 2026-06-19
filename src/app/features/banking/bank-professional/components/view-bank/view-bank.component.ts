import { Component, inject } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { MessageService } from 'primeng/api';
import { PaymentService } from '../../../../../shared/services/payment.service';
import { AuthService } from '../../../../../shared/services/auth.service';
import { BankProfessional } from '../../../../../core/model/bank.model';

@Component({
  selector: 'app-view-bank',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './view-bank.component.html',
  styleUrl: './view-bank.component.scss'
})
export class ViewBankComponent {

  #authService = inject(AuthService);
  #paymentService = inject(PaymentService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  protected bankProfessional: BankProfessional = {} as BankProfessional;

  constructor() {
    this._loadBank();
  }

  private _loadBank() {
    this.#spinner.show('spinnerFullScreen');
    this.#paymentService
      .getBankProfessional(this.#authService.userSnapshot!.userFullData!.id)
      .subscribe({
        next: (bankProfessional) => {
          this.bankProfessional = bankProfessional;
          this.#logger.info('ViewBankComponent: ', 'Bank loaded\n', bankProfessional);
          this.#spinner.hide('spinnerFullScreen');
        },
        error: (error) => {
          this.#logger.error('ViewBankComponent: ', 'Bank not found\n', error);
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({ key: 'toast-feedback-request', severity: 'error', summary: 'Erro', detail: 'Banco não encontrado. Tente novamente.' });
        }
      });
  }
}
