import { Routes } from '@angular/router';
import { ListProductsComponent } from './components/products/list-products/list-products.component';
import { NewProductComponent } from './components/products/new-product/new-product.component';
import { ListServiceComponent } from './components/services/list-service/list-service.component';
import { NewServiceComponent } from './components/services/new-service/new-service.component';
import { OfferingsComponent } from './offerings.component';

export const OFFERINGS_ROUTES: Routes = [
  {
    path: '',
    component: OfferingsComponent,
    providers: [],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'new',
      },
      {
        path: 'service/new',
        component: NewServiceComponent,
      },
      {
        path: 'service/view',
        component: ListServiceComponent,
      },
      {
        path: 'product/new',
        component: NewProductComponent,
      },
      {
        path: 'product/view',
        component: ListProductsComponent,
      },
    ],
  },
];
