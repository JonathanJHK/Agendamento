import { Component, ViewChild, inject } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { FileSelectEvent } from 'primeng/fileupload';
import { Observable, catchError, finalize, of } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { TypeProduct } from '../../../../../core/model/product.model';
import { AuthService } from '../../../../../shared/services/auth.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProductService } from '../../../../../shared/services/product.service';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-new-product',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './new-product.component.html',
  styleUrl: './new-product.component.scss',
})
export class NewProductComponent {
  @ViewChild('fileUpload', { static: false }) fileUpload: any;

  loading: boolean = false;
  type_register: string = 'product';
  filesImage: any[] = [];
  fileImageName: string = '';

  typeProducts$ = new Observable<TypeProduct[]>();

  #router = inject(Router);
  #productService = inject(ProductService);
  #authService = inject(AuthService);
  #messageService = inject(MessageService);
  #spinner = inject(NgxSpinnerService);
  #logger = inject(LoggerService);

  #formBuilderService = inject(NonNullableFormBuilder);

  protected formProduct = this.#formBuilderService.group({
    name: ['', Validators.required],
    photo: [{ value: '', disabled: true }],
    description: [''],
    codeLegacy: [''],
    price: [0.01, Validators.required],
    productTypeId: ['', Validators.required],
    active: [true, Validators.required],
    tax: [10, Validators.required],
    staffId: [
      this.#authService.userSnapshot!.userFullData!.id,
      Validators.required,
    ],
    country: [
      this.#authService.userSnapshot?.country
        ? this.#authService.userSnapshot?.country
        : '',
      Validators.required,
    ],
    organizationId: [environment.organizationId, Validators.required],
  });

  ngOnInit() {
    this.#spinner.show('spinnerFullScreen');
    this.getTypeProducts();
  }

  changeTypeRegister() {
    this.#router.navigate([
      '/professional/register/' + this.type_register + '/new',
    ]);
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formProduct!.controls;
  }

  protected getTypeProducts() {
    this.typeProducts$ = this.#productService
      .getTypeProductsByCountry(this.#authService.userSnapshot!.country)
      .pipe(
        catchError((error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Falha ao buscar os tipos de produtos. Tente novamente.',
          });
          this.#logger.error(
            'NewProductComponent: ',
            'Get Type Products\n',
            error
          );
          return of([]);
        }),
        finalize(() => this.#spinner.hide('spinnerFullScreen'))
      );
  }

  protected saveProduct() {
    this.loading = true;
    this.#spinner.show('spinnerFullScreen');
    this.#productService
      .saveProduct(this.formProduct.getRawValue())
      .pipe(
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      )
      .subscribe({
        next: (data) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Produto cadastrado com sucesso!',
          });
          this.fileUpload.clear();
          this.formProduct.reset();
          this.#logger.info('NewProductComponent: ', 'Save Product\n', data);
        },
        error: (error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Falha ao cadastrar o produto! Tente novamente.',
          });
          this.#logger.error('NewProductComponent: ', 'Save Product\n', error);
        },
      });
  }

  onSelectFile(event: FileSelectEvent) {
    this.filesImage = event.currentFiles;

    if (this.filesImage.length > 0) {
      this.fileImageName = this.filesImage[0].name;
    }

    let fileReader = new FileReader();
    for (let file of event.files) {
      fileReader.readAsDataURL(file);
      fileReader.onload = ((file: any) => {
        return (event: any) => {
          this.formProduct.patchValue({
            photo: event.currentTarget.result,
          });
        };
      })(file);

      fileReader.onerror = (() => {
        return () => {
          this.formProduct.patchValue({ photo: '' });
          this.fileImageName = '';
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Erro ao carregar imagem',
          });
        };
      })();
    }
  }

  onRemoveFile() {
    this.fileUpload.clear();
    this.formProduct.patchValue({ photo: '' });
    this.fileImageName = '';
  }
}
