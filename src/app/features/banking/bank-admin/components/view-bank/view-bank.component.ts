import { Component, inject } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { MessageService } from 'primeng/api';
import { PaymentService } from '../../../../../shared/services/payment.service';
import { BankProfessional } from '../../../../../core/model/bank.model';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-view-bank',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './view-bank.component.html',
  styleUrl: './view-bank.component.scss'
})
export class ViewBankComponent {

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
      .getBankOrganization(environment.organizationId)
      .subscribe({
        next: (bankOrganization) => {
          this.bankProfessional = bankOrganization;
          this.#logger.info('ViewBankComponent: ', 'Bank loaded\n', bankOrganization);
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
