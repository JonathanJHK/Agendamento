import { Routes } from '@angular/router';
import { HomeProfessionalComponent } from './home-professional.component';

export const HOME_PROFESSIONAL_ROUTES: Routes = [{
    path: '',
    component: HomeProfessionalComponent,
    providers: [],
    children: [
        // {
        //     path: 'flight-search',
        //     component: FlightSearchComponent
        // },
        // {
        //     path: 'passenger-search',
        //     component: PassengerSearchComponent
        // },
        // {
        //     path: 'flight-edit/:id',
        //     component: FlightEditComponent
        // }
    ]
}];
