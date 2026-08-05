// src/app/core/services/activites.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ActivitesService {

  private apiUrl = `${environment.apiUrl}/activites`;

  constructor(private http: HttpClient) {}

  obtenirActivites(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/liste/`).pipe(
      map((reponse) =>
        Array.isArray(reponse) ? reponse : (reponse?.results || [])
      )
    );
  }

}