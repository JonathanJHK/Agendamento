import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { catchError, finalize, map, of, switchMap, tap } from 'rxjs';
import { AdminFullDataPayload } from '../../../../../core/model/admin.model';
import {
  ProfessionalFullDataPayload,
  ProfessionalUpdate,
} from '../../../../../core/model/professional.model';
import { ImagePaths } from '../../../../../shared/enums/image-paths.enum';
import { Role } from '../../../../../shared/enums/role';
import { AuthService } from '../../../../../shared/services/auth.service';
import { FilesService } from '../../../../../shared/services/files.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProfessionalService } from '../../../../../shared/services/professional.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { AboutMeComponent } from './components/about-me/about-me.component';
import { ActivityStateComponent } from './components/activity-state/activity-state.component';
import { InfoCardComponent } from './components/info-card/info-card.component';
import { SpecialtyComponent } from './components/specialty/specialty.component';

@Component({
  selector: 'app-view-profile',
  standalone: true,
  imports: [
    SharedModule,
    InfoCardComponent,
    ActivityStateComponent,
    AboutMeComponent,
    SpecialtyComponent,
  ],
  templateUrl: './view-profile.component.html',
  styleUrl: './view-profile.component.scss',
})
export class ViewProfileComponent {
  protected user!: ProfessionalFullDataPayload | AdminFullDataPayload | null;
  protected roleUser: string = '';
  protected permissionEditProfile: boolean = false;
  protected loading: boolean = false;

  #authService = inject(AuthService);
  #professionalService = inject(ProfessionalService);
  #filesService = inject(FilesService);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #logger = inject(LoggerService);
  #router = inject(ActivatedRoute);
  #destroyRef = inject(DestroyRef);

  constructor() {
    this._verifyIsProfileById();
  }

  private _verifyIsProfileById() {
    this.#spinner.show('spinnerFullScreen');
    this.#router.paramMap.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe({
      next: (params) => {
        const id = params.get('id');
        if (id) {
          this._getUserbyId(id);
          this.permissionEditProfile = false;
        } else {
          this._getUserAuth();
        }
      },
      error: (error) => {
        this.#logger.error('ViewProfileComponent: ', 'Id not found\n', error);
        this.#spinner.hide('spinnerFullScreen');
      },
    });
  }

  private _getUserAuth() {
    this.#authService
      .getUserFullData()
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        tap((response) => {
          if (response) {
            this.roleUser =
              this.#authService.userSnapshot?.role ?? Role.PROFESSIONAL;
            this.user = response;

            if (this.roleUser === Role.PROFESSIONAL) {
              this.permissionEditProfile = true;
            }

            this._loadUserPhoto(this.user);

          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail:
                'Ocorreu um erro ao carregar o perfil de usuário. Tente novamente ou contacte o suporte.',
            });
          }
        }),
        catchError((error) => {
          if (this.user) {
            this.user.photo = ImagePaths.USER_PHOTO_DEFAULT;
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Error',
              detail:
                'Ocorreu um erro ao carregar o perfil. Tente novamente ou contacte o suporte.',
            });
          }
          this.#logger.error('ViewProfileComponent: ', 'Get Profile\n', error);
          // Retorna um array vazio em caso de erro
          return of(null);
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

  private _getUserbyId(id: string) {
    this.#professionalService
      .getProfessionalById(id)
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        tap((response) => {
          if (response) {
            this.roleUser = Role.PROFESSIONAL;
            this.user = response;

            this.#logger.info(
              'ViewProfileComponent: ',
              'Professional by Id\n',
              this.user
            );

            this._loadUserPhoto(this.user);

          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail:
                'Ocorreu um erro ao carregar o perfil de usuário. Tente novamente ou contacte o suporte.',
            });
          }
        }),
        catchError((error) => {
          if (this.user) {
            this.user.photo = ImagePaths.USER_PHOTO_DEFAULT;
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Error',
              detail:
                'Ocorreu um erro ao carregar o perfil. Tente novamente ou contacte o suporte.',
            });
          }
          this.#logger.error(
            'ViewProfileComponent: ',
            'Professional by Id\n',
            error
          );
          this.#spinner.hide('spinnerFullScreen');
          // Retorna um array vazio em caso de erro
          return of(null);
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen'))
      )
      .subscribe();
  }

    private _loadUserPhoto(user: ProfessionalFullDataPayload | AdminFullDataPayload | null): void {
      if(user && user?.photo) {
        user.photoLoading = true;
        this.#filesService.getImageByHash(user.photo).pipe(
          takeUntilDestroyed(this.#destroyRef),
          map((image) => ({
            ...user,
            photo: URL.createObjectURL(image),
            photoLoading: false
          })),
          catchError((error) => {
            this.#logger.error(
              'ViewProfileComponent: ', 'Get Image Profile\n',
              error
            );
            return of({
              ...user,
              photo: ImagePaths.USER_PHOTO_DEFAULT,
              photoLoading: false
            });
          })
        ).subscribe((updatedProfessional) => {
          user.photo = updatedProfessional.photo;
          user.photoLoading = updatedProfessional.photoLoading;
        });
      }
    }

  protected onStatusChange(aproved: boolean): void {
    this.#professionalService
      .updateStatusAuthorizedProfessional(
        this.user as ProfessionalFullDataPayload,
        aproved
      )
      .subscribe({
        next: (authorized) => {
          if (aproved) {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso!',
              detail: 'Profissional Aprovado!',
            });
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso!',
              detail: 'Profissional Reprovado!',
            });
          }
          this.#logger.info(
            'ViewProfileComponent: ',
            'Status Autorization Professional\n',
            authorized
          );

          this._verifyIsProfileById();
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Erro ao atualizar o status de autorização do profissional. Por favor, tente novamente.',
          });
          this.#logger.error(
            'ViewProfileComponent: ',
            'Status Autorization Professional\n',
            error
          );
        },
      });
  }

  protected onEditProfile(professional: ProfessionalUpdate): void {
    this.loading = true;
    this.#professionalService.updateProfessional(professional).pipe(
      finalize(() => (this.loading = false))
    ).subscribe({
      next: (data) => {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Alteração salva com sucesso',
        });
        this.#logger.info('ViewProfileComponent: ', 'Save Edit Profile', data);
        this._verifyIsProfileById();
      },
      error: (error) => {
        this.#logger.error(
          'ViewProfileComponent: ',
          'Save Edit Profile\n',
          error
        );
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail: 'Erro ao salvar alteração. Por favor, tente novamente',
        });
      },
    });
  }

  private _isBase64(str: string): boolean {
    try {
      return btoa(atob(str)) === str;
    } catch (err) {
      return false;
    }
  }
}
