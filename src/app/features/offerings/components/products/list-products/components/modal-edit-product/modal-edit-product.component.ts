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
import {
  ProductPayload,
  TypeProduct,
} from '../../../../../../../core/model/product.model';
import { ProductService } from '../../../../../../../shared/services/product.service';
import { MessageService } from 'primeng/api';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoggerService } from '../../../../../../../shared/services/logger.service';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { catchError, finalize, of, tap } from 'rxjs';

@Component({
  selector: 'app-modal-edit-product',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './modal-edit-product.component.html',
  styleUrl: './modal-edit-product.component.scss',
})
export class ModalEditProductComponent implements OnChanges {
  @Input() product: ProductPayload | null = null;
  @Input() typeProducts: TypeProduct[] | null = [];
  @Input()
  get visible(): boolean {
    return this._visible;
  }
  set visible(value: boolean) {
    this._visible = value;
    this.visibleChange.emit(this._visible);
  }

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() productUpdated = new EventEmitter<ProductPayload>();

  private _visible: boolean = false;
  protected loading: boolean = false;

  #productService = inject(ProductService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  #formBuilderService = inject(NonNullableFormBuilder);

  protected formProductEdit = this.#formBuilderService.group({
    name: ['', Validators.required],
    photo: [{ value: ' ', disabled: true }],
    description: [''],
    price: [0.01, Validators.required],
    productTypeId: ['', Validators.required],
    active: [true, Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']?.currentValue) {
      this.setFormProduct(this.product);
    }
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formProductEdit.controls;
  }

  private setFormProduct(product: ProductPayload | null): void {
    if (!product) return;

    this.formProductEdit.patchValue({
      name: product.name || '',
      description: product.description || '',
      photo: product.photo || '',
      price: product.price ?? 0.01,
      productTypeId: product.productTypeId || '',
      active: product.active ?? true,
    });
  }

  protected updateProduct(): void {
    if (this.formProductEdit.valid && this.product?.id) {
      this.#spinner.show('spinnerFullScreen');
      this.loading = true;
      this.#productService
        .updateProductById(this.product.id, this.formProductEdit.getRawValue())
        .pipe(
          tap((updatedProduct) => {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Produto atualizado com sucesso!',
            });
            this.productUpdated.emit(updatedProduct);
          }),
          catchError((error) => {
            this.#logger.error(
              'ModalEditProductComponent: ' + 'updateProduct',
              error
            );
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail: 'Falha ao atualizar o produto! Tente novamente.',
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
        detail: 'Ocorreu um erro ao atualizar o produto! Tente novamente.',
      });
    }
  }

  protected onClose(): void {
    this.visible = false;
  }
}
