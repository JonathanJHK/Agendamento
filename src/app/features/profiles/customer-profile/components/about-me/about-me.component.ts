import { SharedModule } from '../../../../../shared/shared.module';
import { Component, Input, OnInit } from '@angular/core';
import { Customer } from '../../../../../core/model/customer.model';

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './about-me.component.html',
  styleUrl: './about-me.component.scss',
})
export class AboutMeComponent implements OnInit {
  @Input({ required: true }) user!: Customer | null;

  ngOnInit(): void {}
}
