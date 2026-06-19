import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StaffBalance } from '../../core/model/bank-balance-details.mode';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';
import { PaymentService } from '../../shared/services/payment.service';
import { SharedModule } from '../../shared/shared.module';
import { PaymentFilterComponent } from './components/payment-filter/payment-filter.component';
import { PaymentSummaryComponent } from './components/payment-summary/payment-summary.component';
import { PaymentTableComponent } from './components/payment-table/payment-table.component';

@Component({
  selector: 'app-payment-statement',
  standalone: true,
  imports: [
    SharedModule,
    PaymentFilterComponent,
    PaymentSummaryComponent,
    PaymentTableComponent,
  ],
  templateUrl: './payment-statement.component.html',
  styleUrl: './payment-statement.component.scss',
})
export class PaymentStatementComponent {
  protected balanceData$: Observable<StaffBalance> =
    new Observable<StaffBalance>();
  protected summaryData = [];
  protected transactions = [];
  protected userParams = {
    id: '',
    role: '',
  };
  protected isBankAccountRegistered: boolean = false;

  #authService = inject(AuthService);
  #paymentService = inject(PaymentService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #destroyRef = inject(DestroyRef);

  ngOnInit() {
    this._fetchAllData();
  }

  onDateRangeSelected(dateRange: { startDate: Date; endDate: Date }): void {
    // Aqui você pode implementar a lógica para atualizar os dados com base no intervalo de datas
    const { startDate, endDate } = dateRange;
    console.log('Intervalo selecionado:', startDate, endDate);

    // Exemplo: Chamar uma função para buscar dados filtrados por data
    this._loadFilteredData(startDate, endDate);
  }

  private _fetchAllData(): void {
    this._setUserParams();

    this._hasBankAccount()
      .pipe(
        takeUntilDestroyed(this.#destroyRef), // Cancela subscrições automaticamente
        tap((hasBankAccount) => {
          this.isBankAccountRegistered = hasBankAccount;
          if (hasBankAccount) {
            this._loadBalance();
          } else {
            this.balanceData$ = of({} as StaffBalance);
          }
        }),
        catchError((error) => {
          this.#logger.error('Error in _fetchAllData:', error);
          return of(); // Garante continuidade do fluxo
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen')) // Sempre esconde o spinner
      )
      .subscribe();
  }

  private _setUserParams(): void {
    if (this.#authService.isOrganization) {
      this.userParams = {
        id: environment.organizationId || '',
        role: this.#authService.userSnapshot?.role.toLocaleLowerCase() || '',
      };
    } else {
      this.userParams = {
        id: this.#authService.userSnapshot?.userFullData?.id || '',
        role: this.#authService.userSnapshot?.role.toLocaleLowerCase() || '',
      };
    }
  }

  private _loadFilteredData(startDate: Date, endDate: Date): void {
    // Implementar chamada de API ou filtro de dados
  }

  protected onBalanceUpdated(): void {
    this._loadBalance();
  }

  private _hasBankAccount(): Observable<boolean> {
    this.#spinner.show('spinnerFullScreen');

    const bankAccountType = this.#authService.isOrganization
      ? 'Organization'
      : 'Professional';
    const bankAccount$ = this.#authService.isOrganization
      ? this.#paymentService.getBankOrganization(this.userParams.id)
      : this.#paymentService.getBankProfessional(this.userParams.id);

    return bankAccount$.pipe(
      map((bankAccount) => {
        this.#logger.info(
          'PaymentStatementComponent:',
          `GET Bank ${bankAccountType}\n`,
          bankAccount
        );
        return !!bankAccount; // Retorna true se existir cadastro
      }),
      catchError((error) => {
        this.#logger.error(
          'PaymentStatementComponent:',
          `GET Bank ${bankAccountType}\n`,
          error
        );
        return of(false); // Retorna false em caso de erro
      }),
      finalize(() => this.#spinner.hide('spinnerFullScreen'))
    );
  }

  private _loadBalance(): void {
    this.#spinner.show('spinnerFullScreen');

    if (this.#authService.isOrganization) {
      this.balanceData$ = of({} as StaffBalance);
    } else {
      this.balanceData$ = this.#paymentService
        .fetchStaffBalance(this.userParams.id)
        .pipe(
          tap((response) => {
            this.#logger.info(
              'PaymentStatementComponent: ',
              'Fetch Payment',
              response
            );
          }),
          catchError((error) => {
            this.#logger.error(
              'PaymentStatementComponent: ',
              'Fetch Payment',
              error
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail:
                'Ocorreu um erro ao buscar os dados financeiros. Por favor, tente novamente.',
            });
            return of({} as StaffBalance);
          }),
          finalize(() => this.#spinner.hide('spinnerFullScreen'))
        );
    }
  }
}
