import { Component, inject, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ProfessionalResponse } from '../../../../../core/model/professional.model';
import { SharedModule } from '../../../../../shared/shared.module';
import { ImagePaths } from '../../../../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-list-new-professionals',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './list-new-professionals.component.html',
  styleUrl: './list-new-professionals.component.scss',
})
export class ListNewProfessionalsComponent {

  @Input({ required: true }) professionals: ProfessionalResponse = {} as ProfessionalResponse;

  protected imagePath: typeof ImagePaths = ImagePaths;

  #router = inject(Router);

  protected viewProfile(id: string): void {
    this.#router.navigate(['/profile/view/', id]);
  }

  protected navigateToAll(): void {
    this.#router.navigate(['/admin/users/professionals/list']);
  }
}
