import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BoutiquesService {

  private apiUrl = `${environment.apiUrl}/boutiques`;

  constructor(private http: HttpClient) {}

  obtenirMaBoutique(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/liste/`).pipe(
      map((reponse) =>
        Array.isArray(reponse) ? reponse : (reponse?.results || [])
      )
    );
  }

  modifierBoutique(id: number, donnees: FormData): Observable<any> {
    return this.http.patch<any>(
      `${this.apiUrl}/liste/${id}/`,
      donnees
    );
  }

}