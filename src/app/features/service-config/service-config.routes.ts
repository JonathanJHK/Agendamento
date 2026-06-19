import { Routes } from '@angular/router';
import { ServiceConfigComponent } from './service-config.component';
import { ResidenceComponent } from './components/residence/residence.component';

export const SERVICE_CONFIG_ROUTES: Routes = [{
    path: '',
    component: ServiceConfigComponent,
    providers: [],
    children: [
        {
            path: 'residence',
            component: ResidenceComponent
        }
    ]
}];
