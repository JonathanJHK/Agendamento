import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { catchError, finalize, map, of, tap } from 'rxjs';
import { AboutMeComponent } from './components/about-me/about-me.component';
import { ActivityStateComponent } from './components/activity-state/activity-state.component';
import { InfoCardComponent } from './components/info-card/info-card.component';
import { SpecialtyComponent } from './components/specialty/specialty.component';
import { Customer } from '../../../core/model/customer.model';
import { FilesService } from '../../../shared/services/files.service';
import { LoggerService } from '../../../shared/services/logger.service';
import { CustomerService } from '../../../shared/services/customer.service';
import { Role } from '../../../shared/enums/role';
import { ImagePaths } from '../../../shared/enums/image-paths.enum';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [
    SharedModule,
    InfoCardComponent,
    ActivityStateComponent,
    AboutMeComponent,
    SpecialtyComponent,
  ],
  templateUrl: './customer-profile.component.html',
  styleUrl: './customer-profile.component.scss',
})
export class CustomerProfileComponent {
  protected user!: Customer | null;
  protected permissionEditProfile: boolean = false;

  #filesService = inject(FilesService);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #logger = inject(LoggerService);
  #router = inject(ActivatedRoute);
  #destroyRef = inject(DestroyRef);
  #customerService = inject(CustomerService);

  constructor() {
    this._verifyIsProfileById();
  }

  private _verifyIsProfileById() {
    this.#spinner.show('spinnerFullScreen');
    this.#router.paramMap.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe({
      next: (params) => {
        const id = params.get('id');
        if (id) {
          this._getCustomerbyId(id);
          this.permissionEditProfile = false;
        }
      },
      error: (error) => {
        this.#logger.error('ViewProfileComponent: ', 'Id not found\n', error);
        this.#spinner.hide('spinnerFullScreen');
      },
    });
  }

  private _getCustomerbyId(id: string) {
    this.#customerService
      .getCustomerById(id)
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        tap((response) => {
          if (response) {
            this.user = response;

            this.#logger.info(
              'CustomerProfileComponent: ',
              'Customer by Id\n',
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
            'CustomerProfileComponent: ',
            'Customer by Id\n',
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

  private _loadUserPhoto(user: Customer | null): void {
    if (user && user?.photo) {
      user.photoLoading = true;
      this.#filesService
        .getImageByHash(user.photo)
        .pipe(
          takeUntilDestroyed(this.#destroyRef),
          map((image) => ({
            ...user,
            photo: URL.createObjectURL(image),
            photoLoading: false,
          })),
          catchError((error) => {
            this.#logger.error(
              'CustomerProfileComponent: ',
              'Get Image Profile\n',
              error
            );
            return of({
              ...user,
              photo: ImagePaths.USER_PHOTO_DEFAULT,
              photoLoading: false,
            });
          })
        )
        .subscribe((updatedProfessional) => {
          user.photo = updatedProfessional.photo;
          user.photoLoading = updatedProfessional.photoLoading;
        });
    }
  }
}
