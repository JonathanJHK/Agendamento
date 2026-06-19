import { SharedModule } from '../../../../../shared/shared.module';
import { Component, Input, OnInit } from '@angular/core';
import { Customer } from '../../../../../core/model/customer.model';
import { ImagePaths } from '../../../../../shared/enums/image-paths.enum';

@Component({
  selector: 'app-info-card',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './info-card.component.html',
  styleUrl: './info-card.component.scss',
})
export class InfoCardComponent implements OnInit {
  @Input({ required: true }) user!: Customer;

  protected imagePath: typeof ImagePaths = ImagePaths;

  ngOnInit(): void {}

  get customerUser(): Customer {
    return this.user as Customer;
  }

  protected truncateId(id: string): string {
    if (id.length > 5) {
      return id.substring(0, 5) + '...';
    }
    return id;
  }
}
