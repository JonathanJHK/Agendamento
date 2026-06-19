import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { ServicePayload } from '../../../../../../../core/model/service.model';
import { ServicesService } from '../../../../../../../shared/services/services.service';
import { MessageService } from 'primeng/api';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../../../../shared/services/logger.service';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { catchError, finalize, of, tap } from 'rxjs';
import { Specialty } from '../../../../../../../core/model/specialty.model';

@Component({
  selector: 'app-modal-edit-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './modal-edit-service.component.html',
  styleUrl: './modal-edit-service.component.scss',
})
export class ModalEditServiceComponent implements OnChanges {
  @Input() service: ServicePayload | null = null;
  @Input() specialities: Specialty[] | null = [];
  @Input()
  get visible(): boolean {
    return this._visible;
  }
  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(this._visible);
  }

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() serviceUpdated = new EventEmitter<ServicePayload>();

  private _visible: boolean = false;
  protected loading: boolean = false;

  #serviceService = inject(ServicesService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  #formBuilderService = inject(NonNullableFormBuilder);

  protected formServiceEdit = this.#formBuilderService.group({
    name: ['', Validators.required],
    description: [''],
    time: ['', Validators.required],
    unitPrice: [0.01, Validators.required],
    active: [true, Validators.required],
    tax: [10, Validators.required],
    specialtyId: ['', Validators.required],
    atHome: [true, Validators.required],
    onSite: [false, Validators.required],
    online: [false, Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['service']?.currentValue) {
      this.setFormService(this.service);
    }
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formServiceEdit.controls;
  }

  private setFormService(service: ServicePayload | null): void {
    if (service) {
      this.formServiceEdit.patchValue({
        name: service.name,
        description: service.description,
        time: service.time,
        unitPrice: service.unitPrice,
        active: service.active,
        tax: service.tax,
        specialtyId: service.specialtyId,
        atHome: service.atHome,
        onSite: service.onSite,
        online: service.online,
      });
    }
  }

  protected updateService() {
    if (this.formServiceEdit.valid && this.service?.id) {
      this.#spinner.show('spinnerFullScreen');
      this.loading = true;
      this.#serviceService
        .updateServiceById(this.service.id, this.formServiceEdit.getRawValue())
        .pipe(
          tap((updatedService) => {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Serviço atualizado com sucesso!',
            });
            this.serviceUpdated.emit(updatedService);
          }),
          catchError((error) => {
            this.#logger.error(
              'ModalEditServiceComponent: ' + 'updateService',
              error
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail: 'Falha ao atualizar o servico! Tente novamente.',
            });
            return of({});
          }),
          finalize(() => {
            this.#spinner.hide('spinnerFullScreen');
            this.loading = false;
          })
        )
        .subscribe(() => this.onClose());
    } else {
      this.#messageService.add({
        key: 'toast-feedback-request',
        severity: 'error',
        summary: 'Erro',
        detail: 'Ocorreu um erro ao atualizar o servico! Tente novamente.',
      });
    }
  }

  protected convertMinutesToOffsetTime(minutes: number | any) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    const seconds = 0;

    this.formServiceEdit.patchValue({
      time: `${hours.toString().padStart(2, '0')}:${remainingMinutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}+00:00`,
    });
  }

  protected convertOffsetTimeToMinutes(offsetTime: string): number {
    if (!offsetTime) return 0;

    // Remove o "+00:00" e divide em partes [HH, mm, ss]
    const [hours, minutes] = offsetTime
      .replace('+00:00', '')
      .split(':')
      .map(Number);

    // Converter para minutos
    return hours * 60 + minutes;
  }

  protected get serviceDurationInMinutes(): number {
    const offsetTime = this.formServiceEdit.controls['time'].value;
    return this.convertOffsetTimeToMinutes(offsetTime);
  }

  protected set serviceDurationInMinutes(minutes: number) {
    this.convertMinutesToOffsetTime(minutes);
  }

  protected onClose() : void {
    this.visible = false;
  }
}
