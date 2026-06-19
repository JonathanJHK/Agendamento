import { Component } from '@angular/core';
import { SharedModule } from '../../../../../shared/shared.module';

@Component({
  selector: 'app-chat-notification',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './chat-notification.component.html',
  styleUrl: './chat-notification.component.scss',
})
export class ChatNotificationComponent {
  chats: any = [];

  getSeverity(product: any) {
    switch (product.inventoryStatus) {
      case 'INSTOCK':
        return 'info';

      case 'LOWSTOCK':
        return 'warning';

      case 'OUTOFSTOCK':
        return 'danger';

      default:
        return 'danger';
    }
  }
}
