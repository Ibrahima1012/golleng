import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class VocalService {

  private vocalActif: boolean = true;


  definir(actif: boolean): void {
    this.vocalActif = actif;
  }


  lire(texte: string): void {

    if (!this.vocalActif) return;

    if (!('speechSynthesis' in window)) return;


    window.speechSynthesis.cancel();


    const enonce = new SpeechSynthesisUtterance(texte);

    enonce.lang = 'fr-FR';
    enonce.rate = 0.95;
    enonce.pitch = 1;


    window.speechSynthesis.speak(enonce);

  }


  arreter(): void {

    window.speechSynthesis.cancel();

  }


  activerVocal(): void {

    this.vocalActif = true;

  }


  desactiverVocal(): void {

    this.vocalActif = false;
    this.arreter();

  }


  estActif(): boolean {

    return this.vocalActif;

  }

}