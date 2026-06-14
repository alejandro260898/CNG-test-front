import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Pais {
  id: number;
  nombre: string;
  codigo: string;
  continente: string;
}

@Component({
  selector: 'app-countries',
  imports: [CommonModule],
  templateUrl: './countries.html',
  styleUrl: './countries.scss'
})
export class Countries {
  listaPaises = signal<Pais[]>([]);
}
