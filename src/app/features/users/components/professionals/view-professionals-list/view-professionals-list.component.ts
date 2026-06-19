import { Component, inject, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService, MessageService } from 'primeng/api';
import {
  catchError,
  finalize,
  map,
  Observable,
  of,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';
import { ProfessionalFullDataPayload } from '../../../../../core/model/professional.model';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProfessionalService } from '../../../../../shared/services/professional.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { FilesService } from '../../../../../shared/services/files.service';
import { ImagePaths } from '../../../../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-view-professionals-list',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './view-professionals-list.component.html',
  styleUrl: './view-professionals-list.component.scss',
})
export class ViewProfessionalsListComponent implements OnDestroy {
  @ViewChild('menuDropdown') menuDropdown: any;

  protected loading: boolean = true;
  protected selectedUser: ProfessionalFullDataPayload =
    {} as ProfessionalFullDataPayload;
  protected imagePath: typeof ImagePaths = ImagePaths;

  protected totalRecords: number = 0;
  protected professionals$: Observable<ProfessionalFullDataPayload[]> =
    new Observable<ProfessionalFullDataPayload[]>();

  private unsub$ = new Subject<void>();

  #professionalsService = inject(ProfessionalService);
  #filesService = inject(FilesService);
  #router = inject(Router);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #confirmationService = inject(ConfirmationService);
  #logger = inject(LoggerService);

  protected menu_dropdown_items = [
    {
      label: 'Visualizar perfil',
      icon: 'icon-svg icon-person icon__menu-dropdown',
      command: () => {
        this.#router.navigate(['/profile/view', this.selectedUser.id]);
      },
      visible: true,
    },
    {
      label: 'Enviar mensagem',
      icon: 'icon-svg icon-help icon__menu-dropdown',
      command: () => {
        this.#logger.warn(
          'ViewProfessionalsListComponent: ',
          'Send Message in manutenance',
          this.selectedUser
        );
      },
      visible: true,
    },
    {
      label: 'Aprovar profissional',
      icon: 'icon-svg icon-done icon__menu-dropdown-sm',
      command: () => {
        this._updateStatusAuthorizedProfessional(this.selectedUser, true);
      },
      visible: true,
    },
    {
      label: 'Reprovar profissional',
      icon: 'icon-svg icon-close icon__menu-dropdown-sm',
      command: () => {
        this._updateStatusAuthorizedProfessional(this.selectedUser, false);
      },
      visible: true,
    },
    {
      label: 'Inativar profissional',
      icon: 'icon-svg icon-trash icon__menu-dropdown',
      command: () => {
        this.openDeleteModal(this.selectedUser);
      },
      visible: true,
    },
  ];

  ngOnInit(): void {
    this._loadProfessionals('', '', 0, 10);
  }

  getStatusSeverity(status: string): any {
    switch (status) {
      case 'Aprovado':
        return 'success';
      case 'Aguardando Aprovação':
        return 'warning';
      case 'Desaprovado':
        return 'danger';
      default:
        return 'info';
    }
  }

  private _loadProfessionals(
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ): void {
    // unsubscribe to prevent memory leak
    this.unsub$.next();

    this.loading = true; // Estado inicial
    this.#spinner.show('spinnerFullScreen'); // Exibe o spinner

    this.professionals$ = this.#professionalsService
      .getProfessionals(sortField, sortDirection, page, size)
      .pipe(
        tap((response) => {
          this.totalRecords = response.totalElements; // Atualiza o total de registros
          this._loadProfessionalPhotos(response.professionals);
        }),
        map((response) => response.professionals),
        tap((response) => {
          this.#logger.info(
            'ViewProfessionalsListComponent: ',
            'List Professionals with Photo\n',
            response
          );
        }),
        catchError((error) => {
          this.loading = false;

          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao buscar os profissionais. Por favor, tente novamente.',
          });

          this.#logger.error(
            'ViewProfessionalsListComponent: ',
            'List Professional\n',
            error
          );
          return of([]); // Retorna uma lista vazia em caso de erro
        }),
        finalize(() => {
          this.loading = false; // Finaliza o estado de loading
          this.#spinner.hide('spinnerFullScreen'); // Oculta o spinner
        })
      );
  }

  private _loadProfessionalPhotos(
    professionals: ProfessionalFullDataPayload[]
  ): void {
    professionals.forEach((professional) => {
      // Inicializa o estado de carregamento da foto
      professional.photoLoading = true;

      if (professional.photo) {
        this.#filesService
          .getImageByHash(professional.photo)
          .pipe(
            takeUntil(this.unsub$),
            map((image) => ({
              ...professional,
              photo: URL.createObjectURL(image),
              photoLoading: false,
            })),
            catchError((error) => {
              this.#logger.error(
                'ViewProfessionalsListComponent: ',
                'Get Image\n',
                error
              );
              return of({
                ...professional,
                photo: ImagePaths.USER_PHOTO_DEFAULT,
                photoLoading: false,
              });
            })
          )
          .subscribe((updatedProfessional) => {
            // Atualiza a foto do profissional no array diretamente
            professional.photo = updatedProfessional.photo;
            professional.photoLoading = updatedProfessional.photoLoading;
          });
      } else {
        professional.photo = ImagePaths.USER_PHOTO_DEFAULT;
        professional.photoLoading = false;
      }
    });
  }

  protected onPageChange(event: any) : void {
    this._loadProfessionals('', '', event.first / event.rows, event.rows);
  }

  protected updateMenuVisibility(): void {
    this.menu_dropdown_items = this.menu_dropdown_items.map((item) => {
      if (item.label === 'Aprovar profissional') {
        item.visible = !this.selectedUser?.authorized;
      } else if (item.label === 'Reprovar profissional') {
        item.visible = this.selectedUser?.authorized;
      } else if (item.label === 'Inativar profissional') {
        item.visible = this.selectedUser?.cancelUserId === null;
      }
      return item;
    });
  }

  toggleMenuDropdown(
    professional: ProfessionalFullDataPayload,
    event: Event
  ): void {
    this.selectedUser = professional;
    this.updateMenuVisibility();
    this.menuDropdown.toggle(event);
  }

  private _updateStatusAuthorizedProfessional(
    professional: ProfessionalFullDataPayload,
    authorized: boolean
  ): void {
    this.#professionalsService
      .updateStatusAuthorizedProfessional(professional, authorized)
      .subscribe({
        next: (data) => {
          if (authorized) {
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

          this._loadProfessionals('', '', 0, 10);

          this.#logger.info(
            'ViewProfessionalsListComponent: ',
            'Status Autorization Professional\n',
            data
          );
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
            'ViewProfessionalsListComponent: ',
            'Status Autorization Professional\n',
            error
          );
        },
      });
  }

  protected openDeleteModal(professional: ProfessionalFullDataPayload): void {
    this.#confirmationService.confirm({
      header: 'Confirmar exclusão',
      message: `Tem certeza de que deseja excluir o profissional "${professional.name}"?`,
      acceptIcon: 'pi pi-check mr-2',
      rejectIcon: 'pi pi-times mr-2',
      rejectButtonStyleClass:
        'p-button-outlined p-button-secondary p-button-sm',
      acceptButtonStyleClass: 'p-button-sm p-button-danger',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.deleteProfessional(professional);
      },
      reject: () => {
        this.#logger.info('ListServiceComponent: ', ' Delete Service canceled');
      },
    });
  }

  protected deleteProfessional(
    professional: ProfessionalFullDataPayload
  ): void {
    this.loading = true;
    this.#spinner.show('spinnerFullScreen');

    this.#professionalsService
      .deleteProfessionalById(professional.id)
      .pipe(
        tap((response) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso!',
            detail: 'Profissional excluido com sucesso!',
          });
          this.#logger.info(
            'ViewProfessionalsListComponent: ',
            'Delete Professional\n',
            response
          );
          this._loadProfessionals('', '', 0, 10);
        }),
        catchError((error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao excluir o profissional. Por favor, tente novamente.',
          });
          this.#logger.error(
            'ViewProfessionalsListComponent: ',
            'Delete Professional\n',
            error
          );
          return of({});
        }),
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.unsub$.next();
    this.unsub$.complete();
  }
}
