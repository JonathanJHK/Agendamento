import { Component, EventEmitter, inject, Output } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { MessageService } from 'primeng/api';
import { catchError, EMPTY, finalize, tap } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { PasswordResetService } from '../../../../../shared/services/password-reset.service';
import { SharedModule } from '../../../../../shared/shared.module';
import PasswordMatchValidation from '../../../../../shared/validators/password-match.validation';

@Component({
  selector: 'app-login-professional-forgot-password',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './login-professional-forgot-password.component.html',
  styleUrl: './login-professional-forgot-password.component.scss',
})
export class LoginProfessionalForgotPasswordComponent {
  @Output() forgotPassword = new EventEmitter<boolean>();

  protected loading: boolean = false;
  protected stepProgress: number = 0;

  #formBuilderService = inject(NonNullableFormBuilder);
  #resetPasswordService = inject(PasswordResetService);
  #logger = inject(LoggerService);
  #messageService = inject(MessageService);

  protected forgotPasswordForm = this.#formBuilderService.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(40),
        ],
      ],
      newPassword: ['', [Validators.required]],
      tokenResetPassword: ['', [Validators.required, Validators.minLength(6)]],
      organizationId: [environment.organizationId, Validators.required],
    },
    {
      validators: [PasswordMatchValidation.match('password', 'newPassword')],
    }
  );

  protected requestResetForm = this.#formBuilderService.group({
    email: ['', [Validators.required, Validators.email]],
  });

  get formForgot(): { [key: string]: AbstractControl } {
    return this.forgotPasswordForm!.controls;
  }

  protected backToLogin() {
    this.forgotPassword.emit(false);
  }

  protected requestResetPassword() {
    if (this.requestResetForm.valid) {
      this.loading = true;

      this.#resetPasswordService
        .requestResetPassword(this.requestResetForm.getRawValue().email)
        .pipe(
          tap((response) => {
            this.#logger.info(
              'LoginProfessionalForgotPasswordComponent',
              response
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso',
              detail:
                'Redefinição de senha solicitada com sucesso! Confira seu e-mail.',
            });
            this.forgotPasswordForm.patchValue({
              email: this.requestResetForm.get('email')!.value,
            });
            this.stepProgress = 1;
          }),
          catchError((error) => {
            this.#logger.error(
              'LoginProfessionalForgotPasswordComponent',
              error
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail:
                'Erro ao solicitar redefinição de senha. Verifique se o e-mail informado está correto e tente novamente.',
            });
            return EMPTY;
          }),
          finalize(() => (this.loading = false))
        )
        .subscribe();
    } else {
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro!',
        detail:
          'Erro ao solicitar redefinição de senha. Verifique se o e-mail informado está correto e tente novamente.',
      });
    }
  }

  protected confirmResetPassword() {
    if (this.forgotPasswordForm.controls['tokenResetPassword'].valid) {
      this.loading = true;
      this.stepProgress = 2;
      this.loading = false;
    }
  }

  protected resetPassword() {
    if (this.forgotPasswordForm.valid) {
      this.loading = true;

      this.#resetPasswordService
        .resetPassword(this.forgotPasswordForm.getRawValue())
        .pipe(
          tap((response) => {
            this.#logger.info(
              'LoginProfessionalForgotPasswordComponent',
              response
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Senha redefinida com sucesso!',
            });
            this.backToLogin();
          }),
          catchError((error) => {
            this.#logger.error(
              'LoginProfessionalForgotPasswordComponent',
              error
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail: 'Erro ao redefinir senha. Tente novamente.',
            });
            return EMPTY;
          }),
          finalize(() => (this.loading = false))
        )
        .subscribe();
    } else {
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro!',
        detail: 'Erro ao redefinir senha. Tente novamente.',
      });
    }
  }
}
