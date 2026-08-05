import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type TypeApparence = 'defaut' | 'couleur' | 'image';

export interface ApparenceConfig {
  type: TypeApparence;
  couleur: string;
  image: string | null;
  flou: number;
  assombrissement: number;
  texteAgrandi: boolean;
}

const CONFIG_DEFAUT: ApparenceConfig = {
  type: 'defaut',
  couleur: '#F7F5F0',
  image: null,
  flou: 14,
  assombrissement: 10,
  texteAgrandi: false,
};

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private configSubject = new BehaviorSubject<ApparenceConfig>({
    ...CONFIG_DEFAUT
  });

  config$ = this.configSubject.asObservable();


  obtenirConfig(): ApparenceConfig {
    return this.configSubject.value;
  }


  /**
   * Reçoit la configuration depuis la boutique (backend)
   * Appelé au démarrage et après connexion.
   */
  definir(config: Partial<ApparenceConfig>): void {

    this.configSubject.next({
      ...this.configSubject.value,
      ...config
    });

  }


  reinitialiser(): void {

    this.configSubject.next({
      ...CONFIG_DEFAUT
    });

  }

}