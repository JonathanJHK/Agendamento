import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-offerings',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './offerings.component.html',
  styleUrl: './offerings.component.scss'
})
export class OfferingsComponent {

  #current_router_location = inject(Location);

  ngOnInit() {
    // this.#current_router_location.onUrlChange((current_route) => {
    //   console.log(current_route);
    // });
  }

}
