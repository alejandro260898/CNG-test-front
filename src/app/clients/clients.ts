import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Client } from '../services/client';

interface Usuario {
  id: number;
  name: string;
  phone: string;
  email: string;
}

@Component({
  selector: 'app-clients',
  imports: [CommonModule],
  templateUrl: './clients.html',
  styleUrl: './clients.scss',
})
export class Clients implements OnInit {
  private clientService = inject(Client);

  listaUsuarios = signal<Usuario[]>([]);
  cargando = signal(false);

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.clientService.getClients().subscribe({
      next: (respuesta: any) => {
        this.listaUsuarios.set(respuesta.data || []);
        this.cargando.set(false);
      },
      error: (error: any) => {
        console.error('Error al cargar usuarios:', error);
        this.listaUsuarios.set([]);
        this.cargando.set(false);
      },
    });
  }
}
