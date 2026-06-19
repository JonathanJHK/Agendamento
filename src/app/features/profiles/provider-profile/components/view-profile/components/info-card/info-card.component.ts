import { AfterViewChecked, Component, ElementRef, inject, Input, NgZone, OnInit, Output, ViewChild } from '@angular/core';
import { ProfessionalFullDataPayload, ProfessionalUpdate } from '../../../../../../../core/model/professional.model';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { AdminFullDataPayload } from '../../../../../../../core/model/admin.model';
import { Role } from '../../../../../../../shared/enums/role';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Address } from '../../../../../../../core/model/address.model';
import { LoggerService } from '../../../../../../../shared/services/logger.service';
import { ThenableEventEmitter } from '../../../../../../../shared/components/thenable-event-emitter';
import { GoogleApiService } from '../../../../../../../shared/services/google-api.service';
import { ImagePaths } from '../../../../../../../shared/enums/image-paths.enum';
declare var google: any;
import moment from 'moment';

@Component({
  selector: 'app-info-card',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './info-card.component.html',
  styleUrl: './info-card.component.scss'
})
export class InfoCardComponent implements OnInit, AfterViewChecked {

  @Input({ required: true }) user!: ProfessionalFullDataPayload | AdminFullDataPayload | null;
  @Input({ required: true }) roleUser!: string;
  @Input({ required: true }) permissionEditProfile!: boolean;
  @Output() updateProfile = new ThenableEventEmitter<ProfessionalUpdate>();

  @ViewChild('inputPlaceSearchBox', { static: false })
  inputPlaceSearchBox!: ElementRef;

  #googleApiService = inject(GoogleApiService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #messageService = inject(MessageService);
  #ngZone = inject(NgZone);
  #logger = inject(LoggerService);

  protected imagePath: typeof ImagePaths = ImagePaths;
  protected today: Date = new Date();
  protected dateMax: Date = new Date(this.today.getFullYear() - 18, this.today.getMonth(), this.today.getDate());
  protected initializedElementCheck: boolean = false;
  protected loading: boolean = false;

  protected inputEditProfile: { [key: string]: { value: string, edit: boolean } } = {
    phone: {
      value: '',
      edit: false,
    },
    dateOfBirth: {
      value: '',
      edit: false,
    },
    gender: {
      value: '',
      edit: false,
    },
    address: {
      value: '',
      edit: false,
    },
  }
  protected genders = [
    { label: 'Masculino' },
    { label: 'Feminino' },
    { label: 'Outro' },
    { label: 'Não quer informar' },
  ];
  protected formProfessionalEditProfile = this.#formBuilderService.group(
    {
      id: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      gender: ['', Validators.required],
      phone: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(11),
        ],
      ],
      address: this.#formBuilderService.group({
        street: [{ value: '', disabled: true }, Validators.required],
        number: ['', [Validators.required, Validators.min(1)]],
        neighborhood: ['', Validators.required],
        city: [{ value: '', disabled: true }, Validators.required],
        province: [{ value: '', disabled: true }, Validators.required],
        state: ['', Validators.required],
        zipCode: ['', Validators.required],
        country: ['', Validators.required],
        point: this.#formBuilderService.group({
          latitude: [0],
          longitude: [0],
        }),
        timeZoneAddress: ['America/Sao_Paulo'],
      }),
      country: [''],
      staffTypeId: [''],
    }
  );

  ngOnInit(): void {
    if (this.isProfessional() && this.permissionEditProfile) {
      this.setEditProfileForms(this.user as ProfessionalFullDataPayload);
    }
  }

  ngAfterViewChecked() {
    if (
      this.inputPlaceSearchBox &&
      this.inputEditProfile['address'] &&
      !this.initializedElementCheck
    ) {
      this.initializedElementCheck = true;
      this._initGooglePlaceAutocomplete();
    }
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formProfessionalEditProfile.controls;
  }

  isProfessional(): boolean {
    return this.roleUser === Role.PROFESSIONAL;
  }

  isAdmin(): boolean {
    return this.roleUser === Role.ADMIN;
  }

  get professionalUser(): ProfessionalFullDataPayload | null {
    if (this.isProfessional()) {
      return this.user as ProfessionalFullDataPayload;
    }
    return null;
  }

  get adminUser(): AdminFullDataPayload | null {
    if (this.isAdmin()) {
      return this.user as AdminFullDataPayload;
    }
    return null;
  }

  protected setEditProfileForms(data: ProfessionalFullDataPayload): void {
    this.formProfessionalEditProfile.patchValue({
      id: data.id,
      dateOfBirth: data.dateOfBirth || '',
      gender: data.gender,
      phone: data.phone,
      address: {
        street: data.address.street,
        number: data.address.number,
        neighborhood: data.address.neighborhood,
        city: data.address.city,
        province: data.address.province,
        state: data.address.state,
        zipCode: data.address.zipCode,
        country: data.address.country,
        point: {
          latitude: data.address.point.latitude,
          longitude: data.address.point.longitude
        },
        timeZoneAddress: data.address.timeZoneAddress
      },
      country: data.country,
      staffTypeId: data.staffType?.id,
    });
  }

  protected truncateId(id: string): string {
    if (id.length > 5) {
      return id.substring(0, 5) + '...';
    }
    return id;
  }

  protected editProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = true;
    this.inputEditProfile[inputName].value = this.form[inputName].getRawValue();
  }

  protected saveEditProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = false;
    this.loading = true;
    this.updateProfile.emit(this.formProfessionalEditProfile.getRawValue())
      .then(() => {
        this.loading = false;
      })
  }

  protected cancelEditProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = false;
    this.formProfessionalEditProfile.get(inputName)?.patchValue(this.inputEditProfile[inputName].value);
    this.initializedElementCheck = false;
  }

  formatDateString(dateString: string | Date | null): Date | null {
    if (!dateString) return null;

    // Se já for um objeto Date, retorna diretamente
    if (dateString instanceof Date) return dateString;

    // Se for uma string em formato ISO (1980-02-01T04:00:00.000Z)
    if (moment(dateString, moment.ISO_8601, true).isValid()) {
      return new Date(dateString);
    }

    // Se for no formato DD/MM/YYYY (exemplo: 26/12/2002)
    const momentDate = moment(dateString, 'DD/MM/YYYY', true);
    if (momentDate.isValid()) {
      return momentDate.toDate();
    }

    return null; // Retorna null se não conseguir converter
  }

  protected hasEditEnabled(): boolean {
    return Object.values(this.inputEditProfile).some(field => field.edit);
  }

  private _initGooglePlaceAutocomplete(): void {
    const options = {
      types: ['address'],
      componentRestrictions: { country: 'BR' },
    };

    const autocomplete = new google.maps.places.Autocomplete(
      this.inputPlaceSearchBox.nativeElement,
      options
    );

    autocomplete.addListener('place_changed', () => {
      this.#ngZone.run(() => {
        this.loading = true;
        const place = autocomplete.getPlace();
        if (place.geometry) {
          const address = this._getAddressComponentsFromGoogle(place);
          this.formProfessionalEditProfile.patchValue({
            address: {
              street: address.street,
              number: address.number,
              neighborhood: address.neighborhood,
              city: address.city,
              province: address.province,
              state: address.state,
              zipCode: address.zipCode,
              country: address.country,
              point: {
                latitude: place.geometry.location.lat(),
                longitude: place.geometry.location.lng(),
              },
            },
            country: address.country,
          });

          this._getTimeZoneAddress(place.geometry.location.lat(), place.geometry.location.lng());
        } else {
          this.loading = false;
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro',
            detail: 'Endereço inválido',
          });
        }
      });
    });
  }

  private _getTimeZoneAddress(lat: number, lng: number): void {
    this.#googleApiService.getTimeZone(lat, lng).subscribe({
      next: (timeZone) => {
        this.formProfessionalEditProfile.patchValue({
          address: {
            timeZoneAddress: timeZone || 'America/Sao_Paulo',
          },
        });

        this.loading = false;
        this.#logger.info(
          'LoginProfessionalRegisterComponent: ',
          'Timezone\n',
          timeZone
        );
      },
      error: (error) => {
        this.loading = false;
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro!',
          detail:
            'Ocorreu um erro ao atualizar o endereço. Por favor, tente novamente.',
        });

        this.#logger.error(
          'LoginProfessionalRegisterComponent: ',
          'Timezone\n',
          error
        );
      },
    });
  }

  /**
  * Extrai os componentes de endereço de um localização retornado pelo Google Maps.
  * @param {any} place - O objeto de localização retornado pelo Google Maps.
  * @returns {Address} O objeto com os componentes de endereço.
  */
  private _getAddressComponentsFromGoogle(place: any): Address {
    // O objeto que será retornado com os componentes de endereço.
    const addressComponents: Address = {
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      province: '',
      state: '',
      zipCode: '',
      country: '',
      point: {
        latitude: 0,
        longitude: 0,
      },
      timeZoneAddress: '',
    };

    // Percorre cada componente de endereço do localização.
    for (const component of place.address_components) {
      // Obtém os tipos do componente de endereço.
      const types = component.types;

      // Verifica se o componente é uma rua.
      if (types.includes('route')) {
        addressComponents.street = component.long_name;
      }
      // Verifica se o componente é um número de rua.
      else if (types.includes('street_number')) {
        addressComponents.number = component.long_name;
      }
      // Verifica se o componente é um bairro ou subdistrito.
      else if (
        types.includes('sublocality') ||
        types.includes('sublocality_level_1')
      ) {
        addressComponents.neighborhood = component.long_name;
      }
      // Verifica se o componente é uma cidade.
      else if (types.includes('administrative_area_level_2')) {
        addressComponents.city = component.long_name;
      }
      // Verifica se o componente é uma unidade federativa.
      else if (types.includes('administrative_area_level_1')) {
        addressComponents.state = component.long_name;
        addressComponents.province = component.short_name;
      }
      // Verifica se o componente é um código postal.
      else if (types.includes('postal_code')) {
        addressComponents.zipCode = component.long_name;
      }
      // Verifica se o componente é um país.
      else if (types.includes('country')) {
        addressComponents.country = component.long_name;
      }
    }

    // Retorna o objeto com os componentes de endereço.
    return addressComponents;
  }

}
