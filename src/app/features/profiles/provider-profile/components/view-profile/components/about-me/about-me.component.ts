import { Component, inject, Input, OnInit, Output } from '@angular/core';
import { ProfessionalFullDataPayload, ProfessionalUpdate } from '../../../../../../../core/model/professional.model';
import { SharedModule } from '../../../../../../../shared/shared.module';
import { AdminFullDataPayload } from '../../../../../../../core/model/admin.model';
import { Role } from '../../../../../../../shared/enums/role';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ThenableEventEmitter } from '../../../../../../../shared/components/thenable-event-emitter';

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './about-me.component.html',
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent implements OnInit {

  @Input({ required: true }) user!: ProfessionalFullDataPayload | AdminFullDataPayload | null;
  @Input({ required: true }) roleUser!: string;
  @Input({ required: true }) permissionEditProfile!: boolean;
  @Input({ required: true }) loading: boolean = false;
  @Output() updateProfile = new ThenableEventEmitter<ProfessionalUpdate>();

  #formBuilderService = inject(NonNullableFormBuilder);

  protected formProfessionalEditProfile = this.#formBuilderService.group(
    {
      id: ['', Validators.required],
      staffTypeId: ['', Validators.required],
      description: [''],
    }
  );
  protected inputEditProfile : { [key: string]: { value: string, edit: boolean } } = {
    description: {
      value: '',
      edit: false,
    }
  }

  ngOnInit(): void {
    if (this.isProfessional() && this.permissionEditProfile) {
      this.setEditProfileForms(this.user as ProfessionalFullDataPayload);
    }
  }

  get form(): { [key: string]: AbstractControl } {
    return this.formProfessionalEditProfile.controls;
  }

  get professionalUser(): ProfessionalFullDataPayload | null {
    if (this.isProfessional()) {
      return this.user as ProfessionalFullDataPayload;
    }
    return null;
  }

  isProfessional(): boolean {
    return this.roleUser === Role.PROFESSIONAL;
  }

  isAdmin(): boolean {
    return this.roleUser === Role.ADMIN;
  }

  protected setEditProfileForms(data: ProfessionalFullDataPayload): void {
    this.formProfessionalEditProfile.patchValue({
      id: data.id,
      staffTypeId: data.staffType?.id,
      description: data.description || '',
    });
  }
  protected editProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = true;
    this.inputEditProfile[inputName].value = this.form[inputName].getRawValue();
  }

  protected saveEditProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = false;
    this.loading = true;
    this.updateProfile.emit(this.formProfessionalEditProfile.getRawValue());
  }

  protected cancelEditProfile(inputName: string): void {
    this.inputEditProfile[inputName].edit = false;
    this.formProfessionalEditProfile.get(inputName)?.patchValue(this.inputEditProfile[inputName].value);
  }

}
