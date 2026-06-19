import { Component, DestroyRef, inject } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { AverageRatingChartComponent } from './components/average-rating-chart/average-rating-chart.component';
import { CardInfoComponent } from './components/card-info/card-info.component';
import { ChatNotificationComponent } from './components/chat-notification/chat-notification.component';
import { ListNewProfessionalsComponent } from './components/list-new-professionals/list-new-professionals.component';
import { ProfessionalService } from '../../../shared/services/professional.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../shared/services/logger.service';
import { catchError, finalize, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { ProfessionalFullDataPayload, ProfessionalResponse } from '../../../core/model/professional.model';
import { MessageService } from 'primeng/api';
import { StatisticService } from '../../../shared/services/statistic.service';
import { StatisticsAdminDataPayload } from '../../../core/model/statistic.model';
import { FilesService } from '../../../shared/services/files.service';
import { ImagePaths } from '../../../shared/enums/image-paths.enum';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-home-admin',
  standalone: true,
  imports: [SharedModule, ListNewProfessionalsComponent, CardInfoComponent, AverageRatingChartComponent, ChatNotificationComponent],
  templateUrl: './home-admin.component.html',
  styleUrl: './home-admin.component.scss'
})
export class HomeAdminComponent {

  protected allDataHome$: Observable<{ professionals: ProfessionalResponse, statistics: StatisticsAdminDataPayload }> = new Observable<{ professionals: ProfessionalResponse, statistics: StatisticsAdminDataPayload }>();
  protected imagePaths: typeof ImagePaths = ImagePaths;

  #professionalsService = inject(ProfessionalService);
  #statisticService = inject(StatisticService);
  #filesService = inject(FilesService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);
  #messageService = inject(MessageService);
  #destroyRef = inject(DestroyRef);

  constructor() {
    this._fetchAllData();
  }

  private _fetchAllData() {
    this.#spinner.show('spinnerFullScreen');

    const profissionals$ = this.#professionalsService.getProfessionals('', '', 0, 4).pipe(
      tap((response) => {
        this.#logger.info('HomeAdminComponent: ', 'Fetch Professionals\n', response);
        this._loadProfessionalPhotos(response.professionals);
      }),
      catchError((error) => {
        this.#logger.error('HomeAdminComponent: Fetch Professionals\n', error);
        return of({} as ProfessionalResponse);
      })
    );

    const statistics$ = this.#statisticService.getStatisticsOrganization().pipe(
      catchError((error) => {
        this.#logger.error('HomeAdminComponent: Fetch Statistics\n', error);
        return of({} as StatisticsAdminDataPayload);
      })
    );

    this.allDataHome$ = forkJoin({ professionals: profissionals$, statistics: statistics$ })
      .pipe(
        tap(({ professionals, statistics }) => {
          this.#logger.info(
            'HomeAdminComponent: ',
            'List New Professionals\n',
            professionals
          );
          this.#logger.info(
            'HomeAdminComponent: ',
            'Statistics\n',
            statistics
          );
        }),
        catchError((error) => {
          this.#logger.error('HomeAdminComponent: ', 'Fetch All Data\n', error);
          this.#messageService.add({ key: 'toast-feedback-request', severity: 'error', summary: 'Error', detail: 'Ocorreu um erro ao carregar os dados. Por favor, tente novamente ou entre em contato com o suporte.' });
          this.#spinner.hide('spinnerFullScreen');
          return of({ professionals: {} as ProfessionalResponse, statistics: {} as StatisticsAdminDataPayload });
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen')),
      );
  }

  private _loadProfessionalPhotos(professionals: ProfessionalFullDataPayload[]): void {
    professionals.forEach((professional) => {
      // Inicializa o estado de carregamento da foto
      professional.photoLoading = true;

      if (professional.photo) {
        this.#filesService.getImageByHash(professional.photo).pipe(
          takeUntilDestroyed(this.#destroyRef),
          map((image) => ({
            ...professional,
            photo: URL.createObjectURL(image),
            photoLoading: false
          })),
          catchError((error) => {
            this.#logger.error(
              'ViewProfessionalsListComponent: ', 'Get Image\n',
              error
            );
            return of({
              ...professional,
              photo: ImagePaths.USER_PHOTO_DEFAULT,
              photoLoading: false
            });
          })
        ).subscribe((updatedProfessional) => {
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
}
