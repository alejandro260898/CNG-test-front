import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProveedorService } from '../servicios/proveedor.service';

interface Proveedor {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
  estatus: string;
  productos?: any[];
}

interface ProductoProveedor {
  id: number;
  sku: string;
  nombre: string;
  precio: number;
  inventario: number;
  es_promocion: boolean;
}

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CurrencyPipe],
  templateUrl: './proveedores.component.html',
  styleUrl: './proveedores.component.scss'
})
export class ProveedoresComponent implements OnInit {
  private proveedorService = inject(ProveedorService);
  private fb = inject(FormBuilder);

  listaProveedores = signal<Proveedor[]>([]);
  cargando = signal(false);
  terminoBusqueda = signal('');
  modalAbierto = signal(false);
  modalArchivarAbierto = signal(false);
  modalProductosAbierto = signal(false);
  proveedorSeleccionado = signal<Proveedor | null>(null);
  proveedorParaArchivar = signal<Proveedor | null>(null);
  proveedorProductos = signal<Proveedor | null>(null);
  listaProductosProveedor = signal<ProductoProveedor[]>([]);
  cargandoProductos = signal(false);

  formulario: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(255)]],
    correo: ['', [Validators.email, Validators.maxLength(255)]],
    telefono: ['', [Validators.maxLength(255)]],
    direccion: ['', [Validators.maxLength(255)]],
    estatus: ['activo']
  });

  proveedoresFiltrados = computed(() => {
    const termino = this.terminoBusqueda().toLowerCase().trim();
    const proveedores = this.listaProveedores();
    
    if (!termino) {
      return proveedores;
    }
    
    return proveedores.filter(p => 
      p.nombre.toLowerCase().includes(termino) ||
      p.correo?.toLowerCase().includes(termino)
    );
  });

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.cargando.set(true);
    this.proveedorService.obtenerProveedores().subscribe({
      next: (respuesta) => {
        this.listaProveedores.set(respuesta.data || []);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar proveedores:', error);
        this.listaProveedores.set([]);
        this.cargando.set(false);
      }
    });
  }

  actualizarBusqueda(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.terminoBusqueda.set(input.value);
  }

  abrirModalCrear(): void {
    this.proveedorSeleccionado.set(null);
    this.formulario.reset({ estatus: 'activo' });
    this.modalAbierto.set(true);
  }

  abrirModalEditar(proveedor: Proveedor): void {
    this.proveedorSeleccionado.set(proveedor);
    this.formulario.patchValue({
      nombre: proveedor.nombre,
      correo: proveedor.correo,
      telefono: proveedor.telefono,
      direccion: proveedor.direccion,
      estatus: proveedor.estatus
    });
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
    this.proveedorSeleccionado.set(null);
    this.formulario.reset({ estatus: 'activo' });
  }

  guardarProveedor(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.value;
    const seleccionado = this.proveedorSeleccionado();

    if (seleccionado) {
      this.proveedorService.actualizarProveedor(seleccionado.id, datos).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarProveedores();
        },
        error: (error) => {
          console.error('Error al actualizar proveedor:', error);
        }
      });
    } else {
      this.proveedorService.crearProveedor(datos).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarProveedores();
        },
        error: (error) => {
          console.error('Error al crear proveedor:', error);
        }
      });
    }
  }

  abrirModalProductos(proveedor: Proveedor): void {
    this.proveedorProductos.set(proveedor);
    this.listaProductosProveedor.set([]);
    this.cargandoProductos.set(true);
    this.modalProductosAbierto.set(true);

    this.proveedorService.obtenerProductosProveedor(proveedor.id).subscribe({
      next: (respuesta) => {
        this.listaProductosProveedor.set(respuesta.data?.productos || []);
        this.cargandoProductos.set(false);
      },
      error: (error) => {
        console.error('Error al cargar productos del proveedor:', error);
        this.listaProductosProveedor.set([]);
        this.cargandoProductos.set(false);
      }
    });
  }

  cerrarModalProductos(): void {
    this.modalProductosAbierto.set(false);
    this.proveedorProductos.set(null);
    this.listaProductosProveedor.set([]);
    this.cargandoProductos.set(false);
  }

  abrirModalArchivar(proveedor: Proveedor): void {
    this.proveedorParaArchivar.set(proveedor);
    this.modalArchivarAbierto.set(true);
  }

  cerrarModalArchivar(): void {
    this.modalArchivarAbierto.set(false);
    this.proveedorParaArchivar.set(null);
  }

  confirmarArchivar(): void {
    const proveedor = this.proveedorParaArchivar();
    if (!proveedor) {
      return;
    }

    this.proveedorService.archivarProveedor(proveedor.id).subscribe({
      next: () => {
        this.cerrarModalArchivar();
        this.cargarProveedores();
      },
      error: (error) => {
        console.error('Error al archivar proveedor:', error);
      }
    });
  }

  contarProductos(proveedor: Proveedor): number {
    return proveedor.productos?.length || 0;
  }
}
