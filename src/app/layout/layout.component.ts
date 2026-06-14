import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  // true = visible en desktop por defecto
  sidebarExpandido = signal(typeof window !== 'undefined' ? window.innerWidth > 768 : true);

  elementosMenu = [
    { ruta: '/productos',   etiqueta: 'Productos',   icono: 'caja'    },
    { ruta: '/proveedores', etiqueta: 'Proveedores', icono: 'camion'  },
    { ruta: '/clientes',    etiqueta: 'Usuarios',    icono: 'persona' },
    { ruta: '/paises',      etiqueta: 'Países',      icono: 'globo'   }
  ];

  constructor(private router: Router) {}

  obtenerTituloSeccion(): string {
    const rutaActual = this.router.url;
    const elemento = this.elementosMenu.find(item => rutaActual.startsWith(item.ruta));
    return elemento ? elemento.etiqueta : 'Panel';
  }

  alternarSidebar(): void {
    this.sidebarExpandido.update(v => !v);
  }

  cerrarSidebarSiMovil(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      this.sidebarExpandido.set(false);
    }
  }

  esMovil(): boolean {
    return typeof window !== 'undefined' && window.innerWidth <= 768;
  }
}
