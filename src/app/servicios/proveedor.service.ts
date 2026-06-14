import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProveedorService {
  private urlApi = environment.apiUrl;
  private http = inject(HttpClient);

  obtenerProveedores(): Observable<any> {
    return this.http.get<any>(`${this.urlApi}proveedores`);
  }

  obtenerProveedor(id: number): Observable<any> {
    return this.http.get<any>(`${this.urlApi}proveedores/${id}`);
  }

  crearProveedor(datos: any): Observable<any> {
    return this.http.post<any>(`${this.urlApi}proveedores`, datos);
  }

  actualizarProveedor(id: number, datos: any): Observable<any> {
    return this.http.put<any>(`${this.urlApi}proveedores/${id}`, datos);
  }

  obtenerProductosProveedor(id: number): Observable<any> {
    return this.http.get<any>(`${this.urlApi}proveedores/${id}/productos`);
  }

  archivarProveedor(id: number): Observable<any> {
    return this.http.delete<any>(`${this.urlApi}proveedores/${id}`);
  }
}
