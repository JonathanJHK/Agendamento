import { Location } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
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
import { ImagePaths } from '../../../shared/enums/image-paths.enum';
import { Role } from '../../../shared/enums/role';
import { AuthService } from '../../../shared/services/auth.service';
import { LocalStorageService } from '../../../shared/services/local-storage.service';
import { LoggerService } from '../../../shared/services/logger.service';
import { SharedModule } from '../../../shared/shared.module';
import { LoginProfessionalForgotPasswordComponent } from './components/login-professional-forgot-password/login-professional-forgot-password.component';
import { LoginProfessionalRegisterComponent } from './components/login-professional-register/login-professional-register.component';
import { LoginProfessionalSocialLoginComponent } from './components/login-professional-social-login/login-professional-social-login.component';

@Component({
  selector: 'app-login-professional',
  standalone: true,
  imports: [
    SharedModule,
    LoginProfessionalRegisterComponent,
    LoginProfessionalSocialLoginComponent,
    LoginProfessionalForgotPasswordComponent,
  ],
  templateUrl: './login-professional.component.html',
  styleUrl: './login-professional.component.scss',
})
export class LoginProfessionalComponent implements OnInit {
  formLogin!: FormGroup;
  protected loading: boolean = false;
  protected ImagePath: typeof ImagePaths = ImagePaths;
  protected hasForgotPassword: boolean = false;

  #messageService = inject(MessageService);
  #authService = inject(AuthService);
  #router = inject(Router);
  #localStorage = inject(LocalStorageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #location = inject(Location);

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
        const route =
          role === Role.PROFESSIONAL ? 'professional/home' : 'admin/home';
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
      this.#logger.error(
        'LoginProfessionalComponent: ',
        'Login Professional\n',
        error
      );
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

  protected textCarousel = [
    {
      title: 'Você está a um passo de transformar sua casa',
      text: 'Descubra a plataforma que conecta você a profissionais de confiança para cuidar de todas as tarefas domésticas. Tenha mais tempo livre e melhore sua qualidade de vida com serviços especializados ao seu alcance.',
    },
    {
      title: 'Seu lar cuidado por especialistas',
      text: 'Acesse nossa plataforma e encontre profissionais qualificados para todos os serviços domésticos. Mais praticidade e tranquilidade para você, com soluções sob medida para o seu dia a dia.',
    },
    {
      title: 'Facilite o seu dia, transforme sua casa',
      text: 'Conecte-se com profissionais experientes e resolva as tarefas do lar de forma rápida e eficiente. Com nossa plataforma, cuidar da sua casa nunca foi tão simples.',
    },
  ];

  forgotPassword(hasForgot: boolean) {
    this.hasForgotPassword = hasForgot;
  }

  submitLogin() {
    this.loading = true;
    this.#authService.login(this.formLogin.value).subscribe({
      next: async (response) => {
        try {
          // Verifica o token do usuário e se o login foi bem-sucedido
          const loginSuccessful = await this.#authService.loginLoadUserJwt(
            response.token,
            false,
            this.formLogin.get('rememberme')?.value || false
          );
          if (loginSuccessful) {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso!',
              detail: 'Profissional logado com sucesso!',
            });
            this.loading = false;
            this.#router.navigate(['/professional/home']); // Navega para a home do profissional

            this.#logger.info(
              'LoginProfessionalComponent: ',
              'Login Professional\n',
              response
            );
          } else {
            // Se falhou o login
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail: 'Erro ao realizar login com as credenciais informadas.',
            });
            this.loading = false;

            this.#logger.error(
              'LoginProfessionalComponent: ',
              'Usuário sem permissão\n'
            );
          }
        } catch (error) {
          // Trata erros no login ou na verificação do token
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail: 'Erro ao realizar login com as credenciais informadas.',
          });
          this.loading = false;
          this.#logger.error(
            'LoginProfessionalComponent: ',
            'Login Professional\n',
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

        this.#logger.error(
          'LoginProfessionalComponent: ',
          'Login Professional\n',
          error
        );
      },
    });
  }
}
