import { Component, inject } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { MessageService } from 'primeng/api';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../shared/services/logger.service';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ContactUsService } from '../../../../shared/services/contact-us.service';
import { AuthService } from '../../../../shared/services/auth.service';
import { catchError, finalize, of, tap } from 'rxjs';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.scss',
})
export class ContactUsComponent {
  protected loading: boolean = false;

  #contactUsService = inject(ContactUsService);
  #authService = inject(AuthService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #formBuilderService = inject(NonNullableFormBuilder);

  protected formContact = this.#formBuilderService.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    cellphone: ['', Validators.required],
    subject: ['', [Validators.required, Validators.maxLength(100)]],
    message: ['', [Validators.required, Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    this.setFormContact();
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formContact!.controls;
  }

  private setFormContact(): void {
    this.formContact.patchValue({
      name: this.#authService.userSnapshot?.name || '',
      email: this.#authService.userSnapshot?.email || '',
      cellphone: this.#authService.userSnapshot?.phone || '',
    });
  }

  protected sendContact(): void {
    if (this.formContact.valid) {
      this.loading = true;
      this.#spinner.show('spinnerFullScreen');
      this.#contactUsService.sendContact(this.formContact.getRawValue()).pipe(
        tap(() => {
          this.#logger.info('ContactUsComponent: ', 'Send contact');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Mensagem enviada com sucesso! Aguarde nosso contato.',
          });
          this.formContact.reset();
        }),
        catchError((error) => {
          this.#logger.error('ContactUsComponent: ', error);
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Falha ao enviar a mensagem. Tente novamente.',
          });
          return of({});
        }),
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      ).subscribe();
    } else {
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro',
        detail: 'Preencha todos os campos.',
      });
    }
  }
}
