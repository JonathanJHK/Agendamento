import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';
import { PaymentService } from '../../shared/services/payment.service';

export const bankRedirectGuard: CanActivateFn = (route, state) => {
  const paymentService = inject(PaymentService);
  const authService = inject(AuthService);
  const router = inject(Router);
  const logger = inject(LoggerService);
  const staffId = authService.userSnapshot?.userFullData?.id; // Obtém o ID do profissional

  if (!staffId) {
    router.navigate(['/login']); // Redireciona se o usuário não estiver autenticado
    return of(false); // Bloqueia a navegação
  }

  return paymentService.getBankProfessional(staffId).pipe(
    map((bankProfessional) => {
      if (bankProfessional && state.url !== '/professional/bank/view') {
        if (bankProfessional) {
          logger.info(
            'BankRedirectGuard: ',
            'GET Bank Professional\n',
            bankProfessional
          );
          router.navigate(['/professional/bank/view']); // Redireciona se o cadastro existir
          return false; // Bloqueia a navegação
        } else {
          return true;
        }
      }
      return true; // Permite acessar a rota de registro se não existir cadastro
    }),
    catchError((error) => {
      // Em caso de erro (ex.: não encontrado), pode-se permitir o acesso à rota de registro
      logger.error('BankRedirectGuard: ', 'GET Bank Professional\n', error);
      return of(true); // Permite acessar a rota de registro
    })
  );
};
