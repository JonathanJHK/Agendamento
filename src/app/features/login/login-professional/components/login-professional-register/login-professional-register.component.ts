import {
  AfterViewChecked,
  Component,
  ElementRef,
  inject,
  NgZone,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MessageService } from 'primeng/api';
import { FileSelectEvent } from 'primeng/fileupload';
import { catchError, forkJoin, Observable, of, switchMap } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { Address } from '../../../../../core/model/address.model';
import { Gender } from '../../../../../core/model/gender.model';
import {
  ProfessionalType,
  ProfessionalUserType,
} from '../../../../../core/model/professional.model';
import { Specialty } from '../../../../../core/model/specialty.model';
import { DOCUMENT_MASK } from '../../../../../shared/constants/document-mask.constants';
import { UserType } from '../../../../../shared/enums/user-type.enum';
import { DocumentTypePersonPayload } from '../../../../../shared/interfaces/document-type.interface';
import { AuthService } from '../../../../../shared/services/auth.service';
import { GoogleApiService } from '../../../../../shared/services/google-api.service';
import { LocalStorageService } from '../../../../../shared/services/local-storage.service';
import { LoggerService } from '../../../../../shared/services/logger.service';
import { ProfessionalService } from '../../../../../shared/services/professional.service';
import { SpecialtyService } from '../../../../../shared/services/specialty.service';
import { SharedModule } from '../../../../../shared/shared.module';
import { DocumentValidation } from '../../../../../shared/validators/document.validation';
import { fullNameValidator } from '../../../../../shared/validators/full-name.validation';
import PasswordMatchValidation from '../../../../../shared/validators/password-match.validation';
declare var google: any;

@Component({
  selector: 'app-login-professional-register',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './login-professional-register.component.html',
  styleUrl: './login-professional-register.component.scss',
})
export class LoginProfessionalRegisterComponent implements AfterViewChecked {
  @ViewChild('fileUploadProfileImage', { static: false })
  fileUploadProfileImage: any;
  @ViewChild('fileUploadLogoImage', { static: false }) fileUploadLogoImage: any;
  @ViewChild('inputPlaceSearchBox', { static: false })
  inputPlaceSearchBox!: ElementRef;

  public readonly Validators = Validators;

  protected loading: boolean = false;
  protected logotype_checked: boolean = false;
  protected registerStep: number = 1;
  protected initializedElementCheck: boolean = false;

  protected filesImageProfile: any[] = [];
  protected filesImageLogo: any[] = [];
  protected skillsAndTreatments: any[] = [];
  protected userTypesProfessional: ProfessionalUserType[] = [];
  protected genders: Gender[] = [];
  protected today = new Date();
  protected dateMax = new Date(
    this.today.getFullYear() - 18,
    this.today.getMonth(),
    this.today.getDate()
  );

  protected documentTypes$ = new Observable<DocumentTypePersonPayload[]>();
  protected documentMask: { label: string; mask: string; person: UserType }[] =
    DOCUMENT_MASK;
  protected documentMaskSelected: string = '9*';
  protected fileNameImageProfile = '';
  protected fileNameImageLogo = '';

  #messageService = inject(MessageService);
  #formBuilderService = inject(NonNullableFormBuilder);
  #professionalService = inject(ProfessionalService);
  #specialtyService = inject(SpecialtyService);
  #spinner = inject(NgxSpinnerService);
  #ngZone = inject(NgZone);
  #authService = inject(AuthService);
  #router = inject(Router);
  #googleApiService = inject(GoogleApiService);
  #logger = inject(LoggerService);
  #localStorage = inject(LocalStorageService);

  protected formProfessionalRegister = this.#formBuilderService.group(
    {
      name: ['', [Validators.required, fullNameValidator()]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(40),
        ],
      ],
      repeatPassword: ['', Validators.required],
      documentType: ['', Validators.required],
      document: ['', [Validators.required]],
      professionalDocument: ['', Validators.required],
      staffType: [''],
      gender: ['', Validators.required],
      skills: [[], Validators.required],
      treatments: [[], Validators.required],
      tags: [''],
      legalName: ['', Validators.required],
      typesUserId: [[]],
      photoLogoType: [{ value: '', disabled: true }],
      photoProfile: [{ value: '', disabled: true }],
      phone: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(11),
        ],
      ],
      cellphone: [''],
      organizationId: [environment.organizationId],
      roleId: [''],
      country: [''],
      description: [''],
      dateOfBirth: ['', Validators.required],
      languageId: [
        this.#localStorage.getLanguageID() || environment.languageId,
      ],
      address: this.#formBuilderService.group({
        street: [{ value: '', disabled: true }, Validators.required],
        number: ['', [Validators.required, Validators.min(1)]],
        neighborhood: ['', Validators.required],
        city: [{ value: '', disabled: true }, Validators.required],
        province: [''],
        state: [{ value: '', disabled: true }, Validators.required],
        zipCode: ['', Validators.required],
        country: ['', Validators.required],
        point: this.#formBuilderService.group({
          latitude: [0],
          longitude: [0],
        }),
        timeZoneAddress: ['America/Sao_Paulo'],
      }),
    },
    {
      validators: [PasswordMatchValidation.match('password', 'repeatPassword')],
    }
  );

  ngOnInit(): void {
    this.setDocumentValidation();
    this._fetchAllData();
  }

  ngAfterViewChecked(): void {
    if (
      this.registerStep === 4 &&
      this.inputPlaceSearchBox &&
      !this.initializedElementCheck
    ) {
      this._initGooglePlaceAutocomplete();
      this.initializedElementCheck = true;
    }
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formProfessionalRegister!.controls;
  }

  private _fetchAllData(): void {
    // Obtém os IDs dos tipos de profissionais por organização
    const skillsAndTreatments$ = this.#professionalService
      .getProfessionalTypeIdsByOrganization()
      .pipe(
        switchMap((staffIds: string[]) =>
          this.#specialtyService.getSpecialtiesbyStaffTypeId(staffIds)
        )
      );

    forkJoin({
      skillsAndTreatments: skillsAndTreatments$,
      documentTypes: this.#professionalService.getDocumentTypes(),
      typeUserId: this.#professionalService.getUserTypeProfessional(),
      roleId: this.#professionalService.getProfessionalsRoleId(),
      typeProfessional: this.#professionalService.getProfessionalsType(),
      genders: this.#professionalService.getGenders(),
    })
      .pipe(
        catchError((error) => {
          this.#logger.error(
            'LoginProfessionalRegisterComponent: ',
            'fetchAllData:\n',
            error
          );
          this.#messageService.add({
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Erro ao buscar dados para o cadastro. Tente novamente. Caso o erro persista, entre em contato com o suporte.',
          });
          return of({
            skillsAndTreatments: [],
            documentTypes: [],
            typeUserId: [],
            roleId: [],
            typeProfessional: [],
            genders: [],
          });
        })
      )
      .subscribe({
        next: ({
          skillsAndTreatments,
          documentTypes,
          typeUserId,
          roleId,
          typeProfessional,
          genders,
        }: {
          skillsAndTreatments: Specialty[];
          documentTypes: DocumentTypePersonPayload[];
          typeUserId: ProfessionalUserType[];
          roleId: any;
          typeProfessional: ProfessionalType[];
          genders: Gender[];
        }) => {
          // Skills and Treatments
          this._loadSkillsAndTreatments(skillsAndTreatments);

          // Document Types
          this._loadDocumentTypes(documentTypes);

          // User Type ID Professional
          this._loadUserTypes(typeUserId);

          // Role ID Professional
          this._loadRoleId(roleId);

          // Professional Type
          this._loadProfessionalType(typeProfessional, 'Fisioterapia');

          // Genders
          this._loadGenders(genders);
        },
      });
  }

  private setDocumentValidation(): void {
    this.formProfessionalRegister
      .get('document')
      ?.setValidators([
        Validators.required,
        DocumentValidation.documentValidator(
          this.formProfessionalRegister.get('documentType') as AbstractControl
        ),
      ]);

    this.formProfessionalRegister
      .get('documentType')
      ?.valueChanges.subscribe(() => {
        this.formProfessionalRegister.get('document')?.updateValueAndValidity();
      });
  }

  private _loadDocumentTypes(data: DocumentTypePersonPayload[]): void {
    if (data && data.length > 0) {
      this.documentTypes$ = of(data);
      this.#logger.info(
        'LoginProfessionalRegisterComponent: ',
        'Document Types\n',
        data
      );
    } else {
      this.#logger.error(
        'LoginProfessionalRegisterComponent: ',
        'Document Types empty',
        data
      );
    }
  }

  private _loadUserTypes(data: ProfessionalUserType[]): void {
    this.userTypesProfessional = data;

    // Busca o ID do tipo de profissional PF
    const professionalPF = this.userTypesProfessional.find(
      (type) => type.company === false
    );
    if (professionalPF) {
      this.formProfessionalRegister.patchValue({
        typesUserId: <any>[professionalPF.id],
      });
    }

    this.#logger.info(
      'LoginProfessionalRegisterComponent: ',
      'User Type ID Professional\n',
      data
    );
  }

  private _setUserType(personType: string): void {
    const person = this.userTypesProfessional.find(
      (type) => type.name == personType
    );
    if (person) {
      this.formProfessionalRegister.patchValue({
        typesUserId: <any>[person.id],
      });
    }
  }

  private _loadRoleId(data: any): void {
    if (data) {
      this.formProfessionalRegister.patchValue({
        roleId: data,
      });

      this.#logger.info(
        'LoginProfessionalRegisterComponent: ',
        'Professional Role ID\n',
        data
      );
    } else {
      this.#logger.error(
        'LoginProfessionalRegisterComponent: ',
        'Professional Role ID empty',
        data
      );
    }
  }

  private _loadProfessionalType(
    data: ProfessionalType[],
    type_selected: string
  ): void {
    if (data && data.length > 0) {
      const professionalType = data.find(
        (type: ProfessionalType) => type.name == type_selected
      );
      if (professionalType) {
        this.formProfessionalRegister.patchValue({
          staffType: professionalType.id,
        });
        this.#logger.info(
          'LoginProfessionalRegisterComponent: ',
          'Professional Type\n',
          data
        );
      } else {
        this.#logger.error(
          'LoginProfessionalRegisterComponent: ',
          'Professional Type name not found',
          data
        );
      }
    } else {
      this.#logger.error(
        'LoginProfessionalRegisterComponent: ',
        'Professional Type empty',
        data
      );
    }
  }

  private _loadSkillsAndTreatments(data: Specialty[]): void {
    if (data && data.length > 0) {
      this.skillsAndTreatments = this._transformData(data);
      this.#logger.info(
        'LoginProfessionalRegisterComponent: ',
        'Skills and Treatments\n',
        data
      );
    } else {
      this.#logger.error(
        'LoginProfessionalRegisterComponent: ',
        'Skills and Treatments empty',
        data
      );
    }
  }

  private _loadGenders(data: Gender[]): void {
    if (data && data.length > 0) {
      this.genders = data;
      this.#logger.info(
        'LoginProfessionalRegisterComponent: ',
        'Genders\n',
        data
      );
    } else {
      this.#logger.error(
        'LoginProfessionalRegisterComponent: ',
        'Genders empty',
        data
      );
    }
  }

  /**
   * Obtém a máscara de documento de acordo com o tipo de documento
   * selecionado.
   *
   * @returns {void}
   */
  protected getMaskByDocument(): void {
    // Obtém o tipo de documento selecionado
    const documentSelected = this.form['documentType'].value;

    // Reseta o valor do campo de documento
    this.form['document'].reset();

    // Inicializa a máscara de documento com o valor padrão
    this.documentMaskSelected = '9*';

    // Encontra a máscara de documento de acordo com o tipo de documento
    // selecionado
    this.documentMask.find((document) => {
      if (document.label === documentSelected.toUpperCase()) {
        // Atualiza a máscara de documento com a máscara encontrada
        this.documentMaskSelected = document.mask;
        this._setUserType(document.person);
      }
    });

    this._setLegalNameValidation(documentSelected.toUpperCase() === 'CNPJ');
  }

  private _setLegalNameValidation(isCNPJ: boolean): void {
    if (isCNPJ) {
      this.formProfessionalRegister
        .get('legalName')
        ?.setValidators([Validators.required]);
    } else {
      this.formProfessionalRegister.get('legalName')?.clearValidators();
    }
    this.formProfessionalRegister.get('legalName')?.updateValueAndValidity();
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
        const place = autocomplete.getPlace();
        if (place.geometry) {
          const address = this._getAddressComponentsFromGoogle(place);
          this.formProfessionalRegister.patchValue({
            address: {
              street: address.street,
              number: address.number,
              neighborhood: address.neighborhood,
              city: address.city,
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
        } else {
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
        addressComponents.state = component.short_name;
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

  private _getCoordinates(
    address: string
  ): Observable<{ lat: number; lng: number; zipCode: string }> {
    return new Observable((observer) => {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode(
        { address: address },
        (
          results: google.maps.GeocoderResult[],
          status: google.maps.GeocoderStatus
        ) => {
          if (status === google.maps.GeocoderStatus.OK && results.length > 0) {
            const location = results[0].geometry.location;
            const zipCode = results[0].address_components.find((component) =>
              component.types.includes('postal_code')
            );
            observer.next({
              lat: location.lat(),
              lng: location.lng(),
              zipCode: zipCode ? zipCode.long_name : '',
            });
            observer.complete();
          } else {
            observer.error('');
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro',
              detail: 'Endereço inválido',
            });
          }
        }
      );
    });
  }

  protected registerNextStep(step: number): void {
    this.registerStep = step;
    if (this.registerStep !== 4) {
      this.initializedElementCheck = false;
    }
  }

  protected onSkillTreatmentChange(event: any, select: boolean): void {
    const selectedNode = event.node;

    const selectedSkills = new Set<string>(
      this.formProfessionalRegister.get('skills')?.value || []
    );
    const selectedTreatments = new Set<string>(
      this.formProfessionalRegister.get('treatments')?.value || []
    );

    if (select) {
      if (selectedNode.children && selectedNode.children.length > 0) {
        // Adiciona todos os tratamentos da skill selecionada
        selectedSkills.add(selectedNode.data);
        selectedNode.children.forEach((child: any) =>
          selectedTreatments.add(child.label)
        );
      } else {
        // Adiciona o tratamento e a skill relacionada
        const skillNode = this._findParentNode(selectedNode);
        if (skillNode) {
          selectedSkills.add(skillNode.data);
        }
        selectedTreatments.add(selectedNode.label);
      }
    } else {
      if (selectedNode.children && selectedNode.children.length > 0) {
        // Remove todos os tratamentos da skill deselecionada
        selectedSkills.delete(selectedNode.data);
        selectedNode.children.forEach((child: any) =>
          selectedTreatments.delete(child.label)
        );
      } else {
        // Remove o tratamento e, se necessário, a skill relacionada
        selectedTreatments.delete(selectedNode.label);
        const skillNode = this._findParentNode(selectedNode);
        if (skillNode) {
          const allTreatmentsDeselected = skillNode.children.every(
            (child: any) => !selectedTreatments.has(child.label)
          );
          if (allTreatmentsDeselected) {
            selectedSkills.delete(skillNode.data);
          }
        }
      }
    }

    this.formProfessionalRegister.patchValue({
      skills: <any>Array.from(selectedSkills),
      treatments: <any>Array.from(selectedTreatments),
    });
  }

  private _findParentNode(node: any): any {
    for (const skill of this.skillsAndTreatments) {
      if (skill.children.some((child: any) => child.label === node.label)) {
        return skill;
      }
    }
    return null;
  }

  private _transformData(data: any[]): any[] {
    return data.map((skill) => ({
      label: skill.name,
      data: skill.id,
      children: skill.treatments.map((treatment: any) => ({
        label: treatment,
        data: treatment,
      })),
    }));
  }

  protected onSelectFileProfileImage(event: FileSelectEvent): void {
    const maxSize = 1000000; // 1MB

    this.filesImageProfile = event.currentFiles;

    if (this.filesImageProfile.length > 0) {
      const file = this.filesImageProfile[0];
      this.fileNameImageProfile = file.name;

      // Verifica o tamanho do arquivo
      if (file.size > maxSize) {
        // Limpa o arquivo selecionado
        this.filesImageProfile = [];
        this.fileNameImageProfile = '';
        return; // Impede que o arquivo seja carregado
      }

      // Carregar o arquivo
      let fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = ((file: any) => {
        return (event: any) => {
          this.formProfessionalRegister.patchValue({
            photoProfile: event.currentTarget.result,
          });
        };
      })(file);

      fileReader.onerror = (() => {
        return () => {
          this.formProfessionalRegister.patchValue({ photoProfile: '' });
          this.fileNameImageProfile = '';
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

  protected onRemoveFileProfileImage(): void {
    this.fileUploadProfileImage.clear();
    this.formProfessionalRegister.patchValue({ photoProfile: '' });
    this.fileNameImageProfile = '';
  }

  protected onSelectFileLogoImage(event: FileSelectEvent): void {
    const maxSize = 1000000; // 1MB

    this.filesImageLogo = event.currentFiles;

    if (this.filesImageLogo.length > 0) {
      const file = this.filesImageLogo[0];
      this.fileNameImageLogo = file.name;

      // Verifica o tamanho do arquivo
      if (file.size > maxSize) {
        // Limpa o arquivo selecionado e o nome da imagem
        this.filesImageLogo = [];
        this.fileNameImageLogo = '';
        return; // Impede que o arquivo seja carregado
      }

      // Carregar o arquivo
      let fileReader = new FileReader();
      fileReader.readAsDataURL(file);

      fileReader.onload = (event: any) => {
        this.formProfessionalRegister.patchValue({
          photoLogoType: event.target.result,
        });
      };

      fileReader.onerror = () => {
        this.formProfessionalRegister.patchValue({ photoLogoType: '' });
        this.fileNameImageLogo = '';
        this.#messageService.add({
          key: 'toast-feedback-request',
          severity: 'error',
          summary: 'Erro',
          detail: 'Erro ao carregar imagem',
        });
      };
    }
  }

  protected onRemoveFileLogoImage(): void {
    this.fileUploadLogoImage.clear();
    this.formProfessionalRegister.patchValue({ photoLogoType: '' });
    this.fileNameImageLogo = '';
  }

  protected onLogoType(checked: boolean): void {
    this.logotype_checked = checked;

    if (!this.logotype_checked) {
      this.onRemoveFileLogoImage();
    }
  }

  protected onSubmit(): void {
    if (this.formProfessionalRegister.valid) {
      this.#spinner.show('spinnerFullScreen');
      this.loading = true;
      const address = this.formProfessionalRegister.getRawValue().address;
      const fullAddress = `${address?.street}, ${address?.number}, ${address?.neighborhood}, ${address?.city}, ${address?.state}, ${address?.zipCode}, ${address?.country}`;

      this._getCoordinates(fullAddress).subscribe({
        next: (coordinates) => {
          const lat = coordinates.lat;
          const lng = coordinates.lng;

          const zipCode = coordinates.zipCode;

          this.#googleApiService.getTimeZone(lat, lng).subscribe({
            next: (timeZone) => {
              this.formProfessionalRegister.patchValue({
                address: {
                  point: {
                    latitude: lat,
                    longitude: lng,
                  },
                  zipCode: zipCode
                    ? zipCode
                    : this.formProfessionalRegister.getRawValue().address
                        .zipCode,
                  timeZoneAddress: timeZone || 'America/Sao_Paulo',
                },
              });

              this.#logger.info(
                'LoginProfessionalRegisterComponent: ',
                'Timezone\n',
                timeZone
              );

              // Enviar o formulário ou executar a ação final através da latitude e longitude
              this._finalizeSubmit();
            },
            error: (error) => {
              this.loading = false;
              this.#spinner.hide('spinnerFullScreen');
              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'error',
                summary: 'Erro!',
                detail:
                  'Ocorreu um erro ao registrar o funcionário. Por favor, tente novamente.',
              });

              this.#logger.error(
                'LoginProfessionalRegisterComponent: ',
                'Timezone\n',
                error
              );
            },
          });
        },
        error: (error) => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao registrar o funcionário. Por favor, tente novamente.',
          });
          this.#logger.error(
            'LoginProfessionalRegisterComponent: ',
            'Coordinates\n',
            error
          );
        },
      });
    }
  }

  private _finalizeSubmit(): void {
    this.loading = true;
    this.#spinner.show('spinnerFullScreen');

    this.#professionalService
      .saveProfessional(this.formProfessionalRegister.getRawValue())
      .subscribe({
        next: async (professional) => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'success',
            summary: 'Sucesso!',
            detail: 'Profissional registrado com sucesso!',
          });

          this.#logger.info(
            'LoginProfessionalRegisterComponent: ',
            'Register New Professional\n',
            professional
          );
          try {
            // Verifica o token do usuário e se o login foi bem-sucedido
            const loginSuccessful = await this.#authService.loginLoadUserJwt(
              professional.jwt,
              false,
              false
            );
            if (loginSuccessful) {
              this.#ngZone.run(() => {
                this.#router.navigate(['/professional/home']);
              });
            } else {
              this.#messageService.add({
                key: 'toast-feedback-request',
                severity: 'error',
                summary: 'Erro!',
                detail:
                  'Ocorreu um erro ao logar. Por favor, tente realizar o login novamente.',
              });

              this.#ngZone.run(() => {
                this.#router.navigate(['/login']);
              });
            }
          } catch (error) {
            this.#messageService.add({
              key: 'toast-feedback-request',
              severity: 'error',
              summary: 'Erro!',
              detail:
                'Ocorreu um erro ao logar. Por favor, tente realizar o login novamente.',
            });
            this.#ngZone.run(() => {
              this.#router.navigate(['/login']);
            });
          }
        },
        error: (error) => {
          this.loading = false;
          this.#spinner.hide('spinnerFullScreen');
          this.#messageService.add({
            key: 'toast-feedback-request',
            severity: 'error',
            summary: 'Erro!',
            detail:
              'Ocorreu um erro ao registrar o profissional. Por favor, tente novamente.',
          });
          this.#logger.error(
            'LoginProfessionalRegisterComponent: ',
            'Register New Professional\n',
            error
          );
        },
      });
  }
}
