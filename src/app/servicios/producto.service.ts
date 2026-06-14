import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  private urlApi = environment.apiUrl;
  private http = inject(HttpClient);

  obtenerProductos(): Observable<any> {
    return this.http.get<any>(`${this.urlApi}productos`);
  }

  obtenerProducto(sku: string): Observable<any> {
    return this.http.get<any>(`${this.urlApi}productos/${sku}`);
  }

  crearProducto(datos: any): Observable<any> {
    return this.http.post<any>(`${this.urlApi}productos`, datos);
  }

  actualizarProducto(sku: string, datos: any): Observable<any> {
    return this.http.put<any>(`${this.urlApi}productos/${sku}`, datos);
  }

  archivarProducto(sku: string): Observable<any> {
    return this.http.delete<any>(`${this.urlApi}productos/${sku}`);
  }
}
