import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Role } from '../../../shared/enums/role';
import { AuthService } from '../../../shared/services/auth.service';
import { LocalStorageService } from '../../../shared/services/local-storage.service';
import { LoggerService } from '../../../shared/services/logger.service';
import { SharedModule } from '../../../shared/shared.module';
import { ImagePaths } from '../../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-login-admin',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './login-admin.component.html',
  styleUrl: './login-admin.component.scss',
})
export class LoginAdminComponent {
  protected formLogin!: FormGroup;
  protected loading: boolean = false;
  protected imagePath: typeof ImagePaths = ImagePaths;

  protected textCarousel = [
    {
      title: 'Você está a um passo de melhorar a sua qualidade de vida',
      text: 'Conheça a plataforma que junta profissionais e pacientes para garantir um atendimento especializado',
    },
    {
      title: 'Você está a um passo de melhorar a sua qualidade de vida 2',
      text: 'Conheça a plataforma que junta profissionais e pacientes para garantir um atendimento especializado',
    },
    {
      title: 'Você está a um passo de melhorar a sua qualidade de vida 3',
      text: 'Conheça a plataforma que junta profissionais e pacientes para garantir um atendimento especializado',
    },
  ];

  #messageService = inject(MessageService);
  #authService = inject(AuthService);
  #router = inject(Router);
  #localStorage = inject(LocalStorageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  ngOnInit() {
    this._redirectToHomePage();
    this._createForm();
  }

  private async _redirectToHomePage(): Promise<void> {
    try {
      // Exibe o spinner antes da requisição
      this.#spinner.show('spinnerFullScreen');

      // Aguarda o primeiro valor emitido por `isLoggedIn` e o trata como uma Promise
      const isLoggedIn = await firstValueFrom(this.#authService.isLoggedIn);

      // Verifica se está logado e redireciona com base no papel do usuário
      if (isLoggedIn) {
        const role = this.#authService.userSnapshot?.role;
        const route = role === Role.PROFESSIONAL ? 'professional/home' : 'admin/home';
        this.#router.navigate([route]);
      }

    } catch (error) {
      // Trata o erro exibindo uma mensagem apropriada e registrando-o
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro!',
        detail: 'Erro ao realizar login com as credenciais informadas.',
      });
      this.#logger.error('LoginProfessionalComponent: ', 'Login Professional\n', error);

    } finally {
      // Oculta o spinner independentemente de sucesso ou erro
      this.#spinner.hide('spinnerFullScreen');
    }
  }


  get form(): { [key: string]: AbstractControl } {
    return this.formLogin!.controls;
  }

  private _createForm(): void {
    this.formLogin = new FormGroup({
      email: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required]),
      languageId: new FormControl(
        this.#localStorage.getLanguageID() || environment.languageId
      ),
      rememberme: new FormControl(false),
    });
  }

  protected submitLogin(): void {
    this.loading = true;
    this.#authService.login(this.formLogin.value).subscribe({
      next: async (response) => {
        try {
          const loginSuccessful = await this.#authService.loginLoadUserJwt(
            response.token,
            true,
            this.formLogin.get('rememberme')?.value || false
          );
          if (loginSuccessful) {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso!',
              detail: 'Administrador logado com sucesso!',
            });
            this.loading = false;
            this.#router.navigate(['/admin/home']);

            this.#logger.info(
              'LoginAdminComponent: ',
              'Login Admin\n',
              response
            );
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail: 'Erro ao realizar login com as credenciais informadas.',
            });
            this.loading = false;

            this.#logger.error(
              'LoginAdminComponent: ',
              'User not authorized\n'
            );
          }
        } catch (error) {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail: 'Erro ao realizar login com as credenciais informadas.',
          });
          this.loading = false;

          this.#logger.error(
            'LoginAdminComponent: ',
            'User not authorized\n',
            error
          );
        }
      },
      error: (error) => {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro!',
          detail: 'Erro ao realizar login com as credenciais informadas.',
        });
        this.loading = false;

        this.#logger.error('LoginAdminComponent: ', 'Login Admin\n', error);
      },
    });
  }
}
