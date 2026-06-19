import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductPayload } from '../../../../../../../core/model/product.model';
import { SharedModule } from '../../../../../../../shared/shared.module';

@Component({
  selector: 'app-modal-details-product',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './modal-details-product.component.html',
  styleUrl: './modal-details-product.component.scss',
})
export class ModalDetailsProductComponent {
  @Input() product: ProductPayload = {} as ProductPayload;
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
