import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../shared/services/logger.service';
import { PaymentService } from '../../shared/services/payment.service';

export const bankAdminRedirectGuard: CanActivateFn = (route, state) => {
  const paymentService = inject(PaymentService);
  const router = inject(Router);
  const logger = inject(LoggerService);
  const organizationId = environment.organizationId; // Obtém o ID da organização da aplicação

  if (!organizationId) {
    router.navigate(['/login']); // Redireciona se o id da organização não for encontrado
    return of(false); // Bloqueia a navegação
  }

  return paymentService.getBankOrganization(organizationId).pipe(
    map((bankOrganization) => {
      if (bankOrganization && state.url !== '/admin/bank/view') {
        if (bankOrganization) {
          logger.info(
            'BankRedirectGuard: ',
            'GET Bank Organization\n',
            bankOrganization
          );
          router.navigate(['/admin/bank/view']); // Redireciona se o cadastro existir
          return false; // Bloqueia a navegação
        } else {
          return true;
        }
      }
      return true; // Permite acessar a rota de registro se não existir cadastro
    }),
    catchError((error) => {
      // Em caso de erro (ex.: não encontrado), pode-se permitir o acesso à rota de registro
      logger.error('BankRedirectGuard: ', 'GET Bank Organization\n', error);
      return of(true); // Permite acessar a rota de registro
    })
  );
};
