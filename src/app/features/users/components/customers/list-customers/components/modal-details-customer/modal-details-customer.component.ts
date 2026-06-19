import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { Customer } from '../../../../../../../core/model/customer.model';
import { ImagePaths } from '../../../../../../../shared/enums/image-paths.enum';
import { InfoCardComponent } from './components/info-card/info-card.component';

@Component({
  selector: 'app-modal-details-customer',
  standalone: true,
  imports: [SharedModule, InfoCardComponent],
  templateUrl: './modal-details-customer.component.html',
  styleUrl: './modal-details-customer.component.scss',
})
export class ModalDetailsCustomerComponent {
  @Input() customer: Customer = {} as Customer;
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

  onClose() {
    this.visible = false;
  }
}
