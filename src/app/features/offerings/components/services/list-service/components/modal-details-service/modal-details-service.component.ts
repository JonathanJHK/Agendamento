import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ServicePayload } from '../../../../../../../core/model/service.model';
import { SharedModule } from '../../../../../../../shared/shared.module';

@Component({
  selector: 'app-modal-details-service',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './modal-details-service.component.html',
  styleUrl: './modal-details-service.component.scss',
})
export class ModalDetailsServiceComponent {
  @Input() service: ServicePayload = {} as ServicePayload;
  @Input()
  get visible(): boolean {
    return this._visible;
  }

  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(this._visible);
  }
  @Output() visibleChange = new EventEmitter<boolean>();

  private _visible: boolean = false;

  protected onClose(): void {
    this.visible = false;
  }
}
