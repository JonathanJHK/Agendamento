import { Component, inject } from '@angular/core';
import {
  FormArray,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { finalize } from 'rxjs';
import {
  Schedule,
  WorkPeriod,
} from '../../../../../../core/model/schedule.model';
import { DAYS_OF_WEEK } from '../../../../../../shared/constants/days-of-week.constants';
import { AuthService } from '../../../../../../shared/services/auth.service';
import { LoggerService } from '../../../../../../shared/services/logger.service';
import { ScheduleService } from '../../../../../../shared/services/schedule.service';
import { SharedModule } from '../../../../../../shared/shared.module';

@Component({
  selector: 'app-hours-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './hours-service.component.html',
  styleUrl: './hours-service.component.scss',
})
export class HoursServiceComponent {
  daysOfWeek = DAYS_OF_WEEK;
  originalScheduleData: any;

  isEditing: boolean = false;
  loading: boolean = false;

  #authService = inject(AuthService);
  #scheduleService = inject(ScheduleService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  protected scheduleForm: FormGroup = this.#formBuilderService.group({
    schedules: this.#formBuilderService.array([]),
  });

  ngOnInit(): void {
    this._loadSchedule();
  }

  get schedules(): FormArray {
    return (this.scheduleForm.get('schedules') as FormArray) || [];
  }

  protected toggleEdit(): void {
    this.isEditing = !this.isEditing;
  }

  private _loadSchedule(): void {
    this.#spinner.show('spinnerFullScreen');
    this.#scheduleService
      .getSchedulesByProfessional(
        this.#authService.userSnapshot?.userFullData?.id || ''
      )
      .subscribe({
        next: (response) => {
          if (response) {
            this.scheduleForm = this.#formBuilderService.group({
              schedules: this.#formBuilderService.array(
                this.daysOfWeek.map((day) => {
                  const dayData = response.find(
                    (d) => d.dayOfWeek === day.value
                  );
                  if (dayData) {
                    return this._createDayGroup(dayData);
                  } else {
                    return this._createEmptyDay(day.value);
                  }
                })
              ),
            });
            this.#logger.info(
              'HoursServiceComponent: ',
              'List of schedules \n',
              response
            );
            this.#spinner.hide('spinnerFullScreen');
          } else {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail:
                'Erro ao carregar o horário de atendimento. Tente novamente.',
            });
            this.#logger.error(
              'HoursServiceComponent: ',
              'List of schedules \n',
              response
            );
            this.#spinner.hide('spinnerFullScreen');
          }
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail:
              'Erro ao carregar o horário de atendimento. Tente novamente.',
          });
          this.#logger.error(
            'HoursServiceComponent: ',
            'List of next appointments \n',
            error
          );
          this.#spinner.hide('spinnerFullScreen');
        },
      });
  }

  // Cria um FormGroup para cada dia da semana
  private _createEmptyDay(dayOfWeek: number): FormGroup {
    return this.#formBuilderService.group({
      id: [''],
      dayOfWeek: [dayOfWeek],
      staffId: [this.#authService.userSnapshot?.userFullData?.id || null],
      workPeriods: this.#formBuilderService.array([]),
      dayOff: [false],
      active: [true],
    });
  }

  private _createDayGroup(dayData: Schedule): FormGroup {
    return this.#formBuilderService.group({
      id: [dayData.id || null],
      staffId: [this.#authService.userSnapshot?.userFullData?.id || null],
      dayOfWeek: [dayData.dayOfWeek],
      workPeriods: this.#formBuilderService.array(
        dayData.workPeriods.map((period) => this._createPeriodGroup(period))
      ),
      dayOff: [dayData.dayOff],
      active: [dayData.active],
    });
  }

  private _createPeriodGroup(period: WorkPeriod): FormGroup {
    return this.#formBuilderService.group({
      startTime: [period?.startTime || null],
      endTime: [period?.endTime || null],
    });
  }

  protected getWorkPeriods(dayIndex: number): FormArray {
    return this.schedules.at(dayIndex).get('workPeriods') as FormArray;
  }

  protected addWorkPeriod(dayIndex: number) {
    const workPeriodGroup = this.#formBuilderService.group({
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
    });
    this.getWorkPeriods(dayIndex).push(workPeriodGroup);
  }

  // Remove um período de trabalho específico de um dia
  protected removeWorkPeriod(dayIndex: number, periodIndex: number) {
    const workPeriods = (this.scheduleForm.get('schedules') as FormArray)
      .at(dayIndex)
      .get('workPeriods') as FormArray;
    workPeriods.removeAt(periodIndex);
  }

  private _resetOriginalForm(scheduleData: any[]): void {
    const schedulesArray = this.scheduleForm.get('schedules') as FormArray;
    schedulesArray.clear();

    scheduleData.forEach((day) => {
      schedulesArray.push(
        this.#formBuilderService.group({
          id: [day.id],
          dayOfWeek: [day.dayOfWeek],
          workPeriods: this.#formBuilderService.array(
            day.workPeriods.map((period: WorkPeriod) =>
              this.#formBuilderService.group({
                startTime: [period.startTime],
                endTime: [period.endTime],
              })
            )
          ),
          dayOff: [day.dayOff],
          active: [day.active],
        })
      );
    });

    this.originalScheduleData = null;
  }

  // Função chamada ao clicar em "Editar"
  protected startEdit(): void {
    this.isEditing = true;
    // Faz uma cópia do horário do formulário para restaurar se necessário
    this.originalScheduleData =
      JSON.parse(
        JSON.stringify(this.scheduleForm.get('schedules')!.getRawValue())
      ) || [];
  }

  // Função chamada ao clicar em "Cancelar"
  protected cancelEdit(): void {
    this.isEditing = false;
    this._resetOriginalForm(this.originalScheduleData);
  }

  updateEnabledSchedule(index: number): void {
    if (!this.isEditing) {
      this.#spinner.show('spinnerFullScreen');
      this.loading = true;

      const dayData = this.schedules.at(index).getRawValue();
      const request = dayData.id
        ? this.#scheduleService.updateSchedule(dayData)
        : this.#scheduleService.createSchedule(dayData);

      request.subscribe({
        next: (response: any) => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Horário atualizado com sucesso.',
          });
          this.#logger.info(
            'HoursServiceComponent: ',
            dayData.id ? 'Update' : 'Create',
            'of schedule \n',
            response
          );
          this._loadSchedule();
        },
        error: (error) => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Erro ao salvar os horários. Tente novamente.',
          });
          this.#logger.error(
            'HoursServiceComponent: ',
            dayData.id ? 'Update' : 'Create',
            'of schedule \n',
            error
          );
        },
      });
    }
  }

  protected onSubmit(): void {
    this.loading = true;
    this.#spinner.show('spinnerFullScreen');

    let success = true;
    let completedRequests = 0;
    const totalRequests = this.schedules.controls.length;

    this.schedules.controls.forEach((day: any) => {
      const dayData = day.value;

      const request = dayData.id
        ? this.#scheduleService.updateSchedule(dayData)
        : this.#scheduleService.createSchedule(dayData);

      request
        .pipe(
          finalize(() => {
            completedRequests++;

            if (completedRequests === totalRequests) {
              this.loading = false;
              this.#spinner.hide('spinnerFullScreen');

              if (success) {
                this.#messageService.add({
                  key: 'toast-feedback-request',
                  severity: 'success',
                  summary: 'Sucesso',
                  detail: 'Todos os horários foram salvos com sucesso.',
                });
              } else {
                this.#messageService.add({
                  key: 'toast-feedback-request',
                  severity: 'error',
                  summary: 'Erro',
                  detail: 'Houve um erro ao salvar os horários.',
                });
              }
              this.isEditing = false;
              this._loadSchedule();
            }
          })
        )
        .subscribe({
          next: (response) => {
            this.#logger.info(
              'HoursServiceComponent: ',
              dayData.id ? 'Update' : 'Create',
              'of schedule \n',
              response
            );
          },
          error: (error) => {
            this.#logger.error(
              'HoursServiceComponent: ',
              dayData.id ? 'Update' : 'Create',
              'of schedule \n',
              error
            );
            success = false;
          },
        });
    });
  }
}
