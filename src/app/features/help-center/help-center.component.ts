import { Component } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FaqComponent } from './components/faq/faq.component';
import { ContactUsComponent } from './components/contact-us/contact-us.component';

@Component({
  selector: 'app-help-center',
  standalone: true,
  imports: [SharedModule, FaqComponent, ContactUsComponent],
  templateUrl: './help-center.component.html',
  styleUrl: './help-center.component.scss',
})
export class HelpCenterComponent {
}
