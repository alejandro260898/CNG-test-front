import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { ProductosComponent } from './productos/productos.component';
import { ProveedoresComponent } from './proveedores/proveedores.component';
import { Clients } from './clients/clients';
import { Countries } from './countries/countries';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'productos', component: ProductosComponent },
      { path: 'proveedores', component: ProveedoresComponent },
      { path: 'clientes', component: Clients },
      { path: 'paises', component: Countries },
      { path: '', redirectTo: 'productos', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'productos' }
];
