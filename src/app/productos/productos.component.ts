import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductoService } from '../servicios/producto.service';
import { ProveedorService } from '../servicios/proveedor.service';

interface Producto {
  id: number;
  sku: string;
  nombre: string;
  precio: number;
  es_promocion: boolean;
  inventario: number;
  fecha_inicio_promocion: string | null;
  proveedores?: any[];
}

interface Proveedor {
  id: number;
  nombre: string;
  correo: string;
}

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CurrencyPipe],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.scss'
})
export class ProductosComponent implements OnInit {
  private productoService = inject(ProductoService);
  private proveedorService = inject(ProveedorService);
  private fb = inject(FormBuilder);

  readonly MAX_CHIPS = 2;
  readonly POR_PAGINA = 8;

  listaProductos = signal<Producto[]>([]);
  listaProveedores = signal<Proveedor[]>([]);
  cargando = signal(false);
  terminoBusqueda = signal('');
  filtroEstado = signal<'todos' | 'activos' | 'en_promocion'>('todos');
  paginaActual = signal(1);

  modalAbierto = signal(false);
  modalArchivarAbierto = signal(false);
  modalProveedoresAbierto = signal(false);

  productoSeleccionado = signal<Producto | null>(null);
  productoParaArchivar = signal<Producto | null>(null);
  proveedoresDelModal = signal<any[]>([]);
  proveedoresSeleccionados = signal<number[]>([]);
  busquedaProveedor = signal('');
  busquedaProveedorActiva = signal(false);
  dropdownStyle = signal({ top: '0px', left: '0px', width: '0px' });

  proveedoresFiltradosModal = computed(() => {
    const termino = this.busquedaProveedor().toLowerCase().trim();
    if (!termino) return [];
    return this.listaProveedores().filter(p => p.nombre.toLowerCase().includes(termino));
  });

  mostrarDropdownProveedores = computed(() =>
    this.busquedaProveedorActiva() && this.busquedaProveedor().trim().length > 0
  );

  formulario: FormGroup = this.fb.group({
    sku: ['', [Validators.required, Validators.maxLength(255)]],
    nombre: ['', [Validators.required, Validators.maxLength(255)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    es_promocion: [false],
    inventario: [0, [Validators.min(0)]],
    fecha_inicio_promocion: ['']
  });

  productosFiltrados = computed(() => {
    const termino = this.terminoBusqueda().toLowerCase().trim();
    const filtro = this.filtroEstado();
    let productos = this.listaProductos();

    if (termino) {
      productos = productos.filter(p =>
        p.nombre.toLowerCase().includes(termino) ||
        p.sku.toLowerCase().includes(termino)
      );
    }

    switch (filtro) {
      case 'activos':
        productos = productos.filter(p => p.inventario > 0);
        break;
      case 'en_promocion':
        productos = productos.filter(p => p.es_promocion);
        break;
    }

    return productos;
  });

  productosPaginados = computed(() => {
    const todos = this.productosFiltrados();
    const pagina = this.paginaActual();
    const inicio = (pagina - 1) * this.POR_PAGINA;
    return todos.slice(inicio, inicio + this.POR_PAGINA);
  });

  totalPaginas = computed(() =>
    Math.ceil(this.productosFiltrados().length / this.POR_PAGINA)
  );

  paginasArray = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, i) => i + 1)
  );

  infoPaginacion = computed(() => {
    const total = this.productosFiltrados().length;
    const pagina = this.paginaActual();
    const inicio = total === 0 ? 0 : (pagina - 1) * this.POR_PAGINA + 1;
    const fin = Math.min(pagina * this.POR_PAGINA, total);
    return { inicio, fin, total };
  });

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarProveedores();
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.productoService.obtenerProductos().subscribe({
      next: (respuesta) => {
        this.listaProductos.set(respuesta.data || []);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.listaProductos.set([]);
        this.cargando.set(false);
      }
    });
  }

  cargarProveedores(): void {
    this.proveedorService.obtenerProveedores().subscribe({
      next: (respuesta) => {
        this.listaProveedores.set(respuesta.data || []);
      },
      error: (error) => {
        console.error('Error al cargar proveedores:', error);
        this.listaProveedores.set([]);
      }
    });
  }

  actualizarBusqueda(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.terminoBusqueda.set(input.value);
    this.paginaActual.set(1);
  }

  actualizarFiltroEstado(evento: Event): void {
    const select = evento.target as HTMLSelectElement;
    this.filtroEstado.set(select.value as 'todos' | 'activos' | 'en_promocion');
    this.paginaActual.set(1);
  }

  cambiarPagina(pagina: number): void {
    const total = this.totalPaginas();
    if (pagina >= 1 && pagina <= total) {
      this.paginaActual.set(pagina);
    }
  }

  truncarNombreProveedor(nombre: string, maximo = 14): string {
    if (nombre.length <= maximo) return nombre;
    return `${nombre.slice(0, maximo).trim()}…`;
  }

  proveedoresVisibles(proveedores: any[]): any[] {
    return proveedores.slice(0, this.MAX_CHIPS);
  }

  cantidadOcultos(proveedores: any[]): number {
    return Math.max(0, proveedores.length - this.MAX_CHIPS);
  }

  abrirModalProveedores(proveedores: any[]): void {
    this.proveedoresDelModal.set(proveedores);
    this.modalProveedoresAbierto.set(true);
  }

  cerrarModalProveedores(): void {
    this.modalProveedoresAbierto.set(false);
    this.proveedoresDelModal.set([]);
  }

  actualizarBusquedaProveedor(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.busquedaProveedor.set(input.value);
    this.busquedaProveedorActiva.set(true);
    this.actualizarPosicionDropdown(input);
  }

  activarBusquedaProveedor(evento: FocusEvent): void {
    const input = evento.target as HTMLInputElement;
    this.actualizarPosicionDropdown(input);
    this.busquedaProveedorActiva.set(true);
  }

  private actualizarPosicionDropdown(input: HTMLInputElement): void {
    const rect = input.getBoundingClientRect();
    this.dropdownStyle.set({
      top: `${rect.bottom + 4}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    });
  }

  desactivarBusquedaProveedor(): void {
    setTimeout(() => this.busquedaProveedorActiva.set(false), 150);
  }

  seleccionarProveedorDropdown(proveedorId: number): void {
    if (!this.estaProveedorSeleccionado(proveedorId)) {
      this.alternarProveedor(proveedorId);
    }
    this.busquedaProveedor.set('');
    this.busquedaProveedorActiva.set(false);
  }

  nombreProveedor(id: number): string {
    return this.listaProveedores().find(p => p.id === id)?.nombre || '';
  }

  abrirCalendario(evento: Event): void {
    const contenedor = evento.currentTarget as HTMLElement;
    const input = contenedor.querySelector('input[type="date"]') as HTMLInputElement | null;
    if (!input) return;

    input.focus();
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        // Algunos navegadores bloquean showPicker fuera de un gesto directo del usuario
      }
    }
  }

  abrirModalCrear(): void {
    this.productoSeleccionado.set(null);
    this.proveedoresSeleccionados.set([]);
    this.busquedaProveedor.set('');
    this.busquedaProveedorActiva.set(false);
    this.formulario.reset({
      sku: '',
      nombre: '',
      precio: 0,
      es_promocion: false,
      inventario: 0,
      fecha_inicio_promocion: ''
    });
    this.formulario.get('sku')?.enable();
    this.modalAbierto.set(true);
  }

  abrirModalEditar(producto: Producto): void {
    this.productoSeleccionado.set(producto);
    this.busquedaProveedor.set('');
    this.busquedaProveedorActiva.set(false);
    const proveedorIds = producto.proveedores?.map(p => p.id) || [];
    this.proveedoresSeleccionados.set(proveedorIds);
    this.formulario.patchValue({
      sku: producto.sku,
      nombre: producto.nombre,
      precio: producto.precio,
      es_promocion: producto.es_promocion,
      inventario: producto.inventario,
      fecha_inicio_promocion: producto.fecha_inicio_promocion?.split('T')[0] || ''
    });
    this.formulario.get('sku')?.disable();
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
    this.productoSeleccionado.set(null);
    this.proveedoresSeleccionados.set([]);
    this.busquedaProveedor.set('');
    this.busquedaProveedorActiva.set(false);
    this.formulario.reset();
    this.formulario.get('sku')?.enable();
  }

  alternarProveedor(proveedorId: number): void {
    const actuales = this.proveedoresSeleccionados();
    if (actuales.includes(proveedorId)) {
      this.proveedoresSeleccionados.set(actuales.filter(id => id !== proveedorId));
    } else {
      this.proveedoresSeleccionados.set([...actuales, proveedorId]);
    }
  }

  estaProveedorSeleccionado(proveedorId: number): boolean {
    return this.proveedoresSeleccionados().includes(proveedorId);
  }

  guardarProducto(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const formValue = this.formulario.getRawValue();
    const datos = {
      ...formValue,
      fecha_inicio_promocion: formValue.fecha_inicio_promocion || null,
      proveedor_ids: this.proveedoresSeleccionados()
    };

    const seleccionado = this.productoSeleccionado();

    if (seleccionado) {
      this.productoService.actualizarProducto(seleccionado.sku, datos).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarProductos();
        },
        error: (error) => {
          console.error('Error al actualizar producto:', error);
        }
      });
    } else {
      this.productoService.crearProducto(datos).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarProductos();
        },
        error: (error) => {
          console.error('Error al crear producto:', error);
        }
      });
    }
  }

  abrirModalArchivar(producto: Producto): void {
    this.productoParaArchivar.set(producto);
    this.modalArchivarAbierto.set(true);
  }

  cerrarModalArchivar(): void {
    this.modalArchivarAbierto.set(false);
    this.productoParaArchivar.set(null);
  }

  confirmarArchivar(): void {
    const producto = this.productoParaArchivar();
    if (!producto) return;

    this.productoService.archivarProducto(producto.sku).subscribe({
      next: () => {
        this.cerrarModalArchivar();
        this.cargarProductos();
      },
      error: (error) => {
        console.error('Error al archivar producto:', error);
      }
    });
  }

  estaActivo(producto: Producto): boolean {
    return producto.inventario > 0;
  }
}
