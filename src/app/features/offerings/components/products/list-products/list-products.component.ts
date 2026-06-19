import { Component, inject, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ConfirmationService, MessageService } from 'primeng/api';
import { catchError, finalize, merge, Observable, of, tap } from 'rxjs';
import {
  ProductPayload,
  TypeProduct,
} from '../../../../../core/model/product.model';
import { AuthService } from '../../../../../shared/services/auth.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProductService } from '../../../../../shared/services/product.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { ModalDetailsProductComponent } from './components/modal-details-product/modal-details-product.component';
import { ModalEditProductComponent } from './components/modal-edit-product/modal-edit-product.component';

@Component({
  selector: 'app-list-products',
  standalone: true,
  imports: [
    SharedModule,
    ModalDetailsProductComponent,
    ModalEditProductComponent,
  ],
  templateUrl: './list-products.component.html',
  styleUrl: './list-products.component.scss',
})
export class ListProductsComponent {
  @ViewChild('menuDropdown') menuDropdown: any;

  protected loading: boolean = true;
  protected selectedProduct: ProductPayload = {} as ProductPayload;
  protected visibleModal: boolean = false;
  protected visibleModalEdit: boolean = false;
  protected totalRecords: number = 0;

  protected products$: Observable<{
    products: ProductPayload[];
    totalElements: number;
  }> = new Observable<{ products: ProductPayload[]; totalElements: number }>();
  protected typeProducts$ = new Observable<TypeProduct[]>();

  #productService = inject(ProductService);
  #authService = inject(AuthService);
  #router = inject(Router);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #confirmationService = inject(ConfirmationService);
  #logger = inject(LoggerService);

  protected menu_dropdown_items = [
    {
      label: 'Visualizar produto',
      icon: 'icon-svg icon-search icon__menu-dropdown',
      command: () => {
        this.openModalDetails();
      },
      visible: true,
    },
    {
      label: 'Editar produto',
      icon: 'icon-svg icon-edit icon__menu-dropdown-sm',
      command: () => {
        this.openModalEdit();
      },
      visible: true,
    },
    // {
    //   label: 'Ativar produto',
    //   icon: 'icon-svg icon-done icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, true);
    //   },
    //   visible: true
    // },
    // {
    //   label: 'Desativar produto',
    //   icon: 'icon-svg icon-close icon__menu-dropdown-sm',
    //   command: () => {
    //     // this._updateStatusAuthorizedProfessional(this.selectedUser, false);
    //   },
    //   visible: true
    // },
    {
      label: 'Remover produto',
      icon: 'icon-svg icon-trash icon__menu-dropdown',
      command: () => {
        this.openDeleteModal(this.selectedProduct);
      },
      visible: true,
    },
  ];

  ngOnInit(): void {
    this.getTypeProducts();
    this._loadProducts(0, 10);
  }

  private _loadProducts(page: number, size: number): void {
    this.#spinner.show('spinnerFullScreen');
    this.loading = true;

    this.products$ = this.#productService
      .getProductByProfessional(
        this.#authService.userSnapshot!.userFullData!.id,
        page,
        size,
        'name',
        'asc'
      )
      .pipe(
        tap((data) => {
          this.#logger.info('ListProductsComponent: ', 'List Products\n', data);
          this.totalRecords = data.totalElements;
        }),
        catchError((error) => {
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao buscar os produtos cadastrados. Por favor, tente novamente.',
          });

          this.#logger.error(
            'ListProductsComponent: ',
            'List Products\n',
            error
          );

          return of({ products: [], totalElements: 0 });
        }),
        finalize(() => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
        })
      );
  }

  protected getTypeProducts(): void {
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

  protected onPageChange(event: any) {
    this._loadProducts(event.first / event.rows, event.rows);
  }

  protected toggleMenuDropdown(product: ProductPayload, event: Event) {
    this.selectedProduct = product;
    this.updateMenuVisibility();
    this.menuDropdown.toggle(event);
  }

  protected updateMenuVisibility() {
    this.menu_dropdown_items = this.menu_dropdown_items.map((item) => {
      if (item.label === 'Ativar produto') {
        item.visible = !this.selectedProduct?.active;
      } else if (item.label === 'Desativar produto') {
        item.visible = this.selectedProduct?.active;
      }
      return item;
    });
  }

  protected updateProductInList(updatedProduct: ProductPayload) {
    this.loading = true;

    this.products$ = this.products$.pipe(
      tap((data) => {
        const updatedProducts = data.products.map((product) =>
          product.id === updatedProduct.id ? updatedProduct : product
        );
        return { products: updatedProducts, totalElements: data.totalElements };
      }),
      finalize(() => (this.loading = false))
    );
  }

  protected openDeleteModal(product: ProductPayload): void {
    this.#confirmationService.confirm({
      header: 'Confirmar exclusão',
      message: `Tem certeza de que deseja excluir o produto "${product.name}"?`,
      acceptIcon: 'pi pi-check mr-2',
      rejectIcon: 'pi pi-times mr-2',
      rejectButtonStyleClass:
        'p-button-outlined p-button-secondary p-button-sm',
      acceptButtonStyleClass: 'p-button-sm p-button-danger',
      acceptLabel: 'Confirmar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.deleteProduct(product);
      },
      reject: () => {
        this.#logger.info('ListProductsComponent: ', ' Delete Product canceled');
      },
    });
  }

    private deleteProduct(product: ProductPayload) {
      if (product.id && product) {
        this.#spinner.show('spinnerFullScreen');
        this.loading = true;

        this.#productService
          .deleteProductById(product.id, product)
          .pipe(
            tap(() => {
              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'success',
                summary: 'Sucesso!',
                detail: 'Produto excluido com sucesso.',
              });
              this.#logger.info('ListProductsComponent: ', 'Delete Product');
              this.products$ = this.products$.pipe(
                tap((data) => {
                  const updatedProducts = data.products.filter(
                    (product) => product.id !== product.id
                  );
                  return {
                    products: updatedProducts,
                    totalElements: data.totalElements - 1,
                  };
                })
              );
            }),
            catchError((error) => {
              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'error',
                summary: 'Erro!',
                detail:
                  'Ocorreu um erro ao excluir o produto. Por favor, tente novamente.',
              });
              this.#logger.error(
                'ListProductsComponent: ',
                'Delete Product',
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
      } else {
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro!',
          detail:
            'Ocorreu um erro ao excluir o produto. Por favor, tente novamente.',
        });
        this.#logger.error('ListProductsComponent: ', 'Delete Product');
      }
    }

  protected openModalDetails() {
    this.visibleModal = true;
  }

  protected openModalEdit() {
    this.visibleModalEdit = true;
  }

}
