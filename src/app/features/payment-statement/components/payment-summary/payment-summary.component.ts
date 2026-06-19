import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService, MessageService } from 'primeng/api';
import { catchError, finalize, of, tap } from 'rxjs';
import { StaffBalance } from '../../../../core/model/bank-balance-details.mode';
import { LoggerService } from '../../../../shared/services/logger.service';
import { PaymentService } from '../../../../shared/services/payment.service';
import { SharedModule } from '../../../../shared/shared.module';

@Component({
  selector: 'app-payment-summary',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './payment-summary.component.html',
  styleUrl: './payment-summary.component.scss',
})
export class PaymentSummaryComponent implements OnChanges {
  @Input() summaryData: any;
  @Input() balanceData: StaffBalance = {} as StaffBalance;
  @Input() userParams: { id: string; role: string } = {} as {
    id: string;
    role: string;
  };
  @Output() balanceUpdated = new EventEmitter<any>();

  protected balanceValue: number = 0.0;

  #paymentService = inject(PaymentService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #confirmationService = inject(ConfirmationService);

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['balanceData']) {
      this.balanceValue =
        changes['balanceData']?.currentValue
          .balanceAvailableForWithdrawPaymentService || 0;
    }
  }

  protected openWithdrawalConfirmation(): void {
    if (this.balanceValue >= 5) {
      this.#confirmationService.confirm({
        header: 'Confirmação de Saque',
        acceptIcon: 'pi pi-check mr-2',
        rejectIcon: 'pi pi-times mr-2',
        rejectButtonStyleClass: 'p-button-outlined p-button-sm',
        acceptButtonStyleClass:
          'p-button-sm colorTheme-primary colorTheme-primary--border',
        acceptLabel: 'Confirmar',
        rejectLabel: 'Cancelar',
        accept: () => {
          this.#spinner.show('spinnerFullScreen');
          this.#paymentService
            .withdrawBalance(
              this.userParams.id,
              this.userParams.role,
              this.balanceValue
            )
            .pipe(
              tap((response) => {
                this.#logger.info(
                  'PaymentStatementComponent: ',
                  'Withdrawal',
                  response
                );
                this.#messageService.add({
                  severity: 'success',
                  summary: 'Sucesso!',
                  detail: 'Saque realizado com sucesso.',
                });
                this.balanceUpdated.emit();
              }),
              catchError((error) => {
                this.#logger.error(
                  'PaymentStatementComponent: ',
                  'Withdrawal',
                  error
                );
                this.#messageService.add({
                  severity: 'error',
                  summary: 'Erro!',
                  detail:
                    'Ocorreu um erro ao realizar o saque. Por favor, tente novamente.',
                });
                return of();
              }),
              finalize(() => this.#spinner.hide('spinnerFullScreen'))
            )
            .subscribe();
        },
        reject: () => {
          this.#logger.info(
            'PaymentStatementComponent: ',
            'Withdrawal canceled'
          );
        },
      });
    } else {
      this.#messageService.add({
        severity: 'warn',
        summary: 'Erro!',
        detail:
          'O valor mínimo para saque é de R$ 5,00. Por favor, tente novamente.',
      });
    }
  }
}
