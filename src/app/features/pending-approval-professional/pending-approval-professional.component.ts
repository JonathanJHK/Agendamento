import { Component, DestroyRef, inject, OnDestroy } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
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
import { ProfessionalFullDataPayload } from '../../core/model/professional.model';
import { LoggerService } from '../../shared/services/logger.service';
import { ProfessionalService } from '../../shared/services/professional.service';
import { SharedModule } from '../../shared/shared.module';
import { FilesService } from '../../shared/services/files.service';
import { ImagePaths } from '../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-pending-approval-professional',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './pending-approval-professional.component.html',
  styleUrl: './pending-approval-professional.component.scss',
})
export class PendingApprovalProfessionalComponent implements OnDestroy {
  loading: boolean = true;
  status: string = 'Aguardando Aprovação';
  first: number = 0;
  imagePath: typeof ImagePaths = ImagePaths;

  protected professionals$: Observable<ProfessionalFullDataPayload[]> =
    new Observable<ProfessionalFullDataPayload[]>();
  totalRecords: number = 0;
  private unsub$ = new Subject<void>();

  #professionalsService = inject(ProfessionalService);
  #filesService = inject(FilesService);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #logger = inject(LoggerService);


  ngOnInit(): void {
    this._loadProfessionals('', '', 0, 10);
  }

  private _loadProfessionals(
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ) {
    // unsubscribe to prevent memory leak
    this.unsub$.next();

    this.#spinner.show('spinnerFullScreen');
    this.loading = true;

    this.professionals$ = this.#professionalsService
      .getProfessionalsByStatusApproval(
        this.status,
        sortField,
        sortDirection,
        page,
        size
      )
      .pipe(
        tap((response) => {
          this.totalRecords = response.totalElements;
          this.#logger.info(
            'PendingApprovalProfessionalComponent: ',
            'List Professionals Pedding Approval\n',
            response
          );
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
            'PendingApprovalProfessionalComponent: ',
            'List Professionals Pedding Approval with Photo\n',
            error
          );

          return of([]);
        }),
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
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

  onPageChange(event: any) {
    this._loadProfessionals('', '', event.first / event.rows, event.rows);
  }

  protected updateStatusAuthorizedProfessional(
    professional: ProfessionalFullDataPayload,
    authorized: boolean
  ) {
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
          this.first = 0;

          this.#logger.info(
            'PendingApprovalProfessionalComponent: ',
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
            'PendingApprovalProfessionalComponent: ',
            'Status Autorization Professional\n',
            error
          );
        },
      });
  }

  ngOnDestroy(): void {
    this.unsub$.next();
    this.unsub$.complete();
  }
}
