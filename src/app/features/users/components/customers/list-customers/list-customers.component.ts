import { Component, inject, OnDestroy, ViewChild } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';
import { ProfessionalFullDataPayload } from '../../../../../core/model/professional.model';
import { ImagePaths } from '../../../../../shared/enums/image-paths.enum';
import { Customer } from '../../../../../core/model/customer.model';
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
import { CustomerService } from '../../../../../shared/services/customer.service';
import { FilesService } from '../../../../../shared/services/files.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ModalDetailsCustomerComponent } from './components/modal-details-customer/modal-details-customer.component';

@Component({
  selector: 'app-list-customers',
  standalone: true,
  imports: [SharedModule, ModalDetailsCustomerComponent],
  templateUrl: './list-customers.component.html',
  styleUrl: './list-customers.component.scss',
})
export class ListCustomersComponent implements OnDestroy {
  @ViewChild('menuDropdown') menuDropdown: any;

  protected loading: boolean = true;
  protected selectedCustomer: Customer = {} as Customer;
  protected imagePath: typeof ImagePaths = ImagePaths;

  protected totalRecords: number = 0;
  protected customers$: Observable<Customer[]> = new Observable<Customer[]>();

  protected isModalOpen: boolean = false;

  private unsub$ = new Subject<void>();

  #customersService = inject(CustomerService);
  #filesService = inject(FilesService);
  #router = inject(Router);
  #spinner = inject(NgxSpinnerService);
  #messageService = inject(MessageService);
  #logger = inject(LoggerService);

  menu_dropdown_items = [
    {
      label: 'Visualizar perfil',
      icon: 'icon-svg icon-person icon__menu-dropdown',
      command: () => {
        this.openModalDetails();
      },
      visible: true,
    },
  ];

  ngOnInit(): void {
    this._loadCustomers('', '', 0, 10);
  }

  private _loadCustomers(
    sortField: string,
    sortDirection: string,
    page: number,
    size: number
  ): void {
    // unsubscribe para evitar vazamento de memória
    this.unsub$.next();

    this.loading = true;
    this.#spinner.show('spinnerFullScreen'); // Exibe o spinner

    this.customers$ = this.#customersService
      .getCustomers(sortField, sortDirection, page, size)
      .pipe(
        tap((response) => {
          this.totalRecords = response.totalElements; // Atualiza o total de registros
          this._loadCustomerPhotos(response.customers);
        }),
        map((response) => response.customers),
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
            'ViewProfessionalsListComponent: ',
            'List Professional\n',
            error
          );
          return of([]); // Retorna uma lista vazia em caso de erro
        }),
        finalize(() => {
          this.loading = false; // Finaliza o estado de loading
          this.#spinner.hide('spinnerFullScreen'); // Oculta o spinner
        })
      );
  }

  private _loadCustomerPhotos(professionals: Customer[]): void {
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
    this._loadCustomers('', '', event.first / event.rows, event.rows);
  }

  toggleMenuDropdown(customer: Customer, event: Event) {
    this.selectedCustomer = customer;
    this.menuDropdown.toggle(event);
  }

  protected openModalDetails() {
    this.isModalOpen = true;
  }

  protected closeModalDetails(event: boolean) {
    this.isModalOpen = event;
  }

  ngOnDestroy(): void {
    this.unsub$.next();
    this.unsub$.complete();
  }
}
