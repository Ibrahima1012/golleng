.page-produits { padding: 28px 24px 60px; max-width: 1100px; margin: 0 auto; }

.entete-page {
  display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;
  .eyebrow { font-family: var(--police-chiffres); font-size: 11px; letter-spacing: 1.4px; text-transform: uppercase; color: var(--texte-secondaire); }
  h1 { font-size: 26px; margin: 4px 0 0; }
}

.bouton-ajouter {
  display: flex; align-items: center; gap: 8px;
  background: var(--indigo-encre); color: white; border: none;
  padding: 12px 20px; border-radius: var(--rayon-petit); font-size: 14px; font-weight: 700;
  cursor: pointer;
  .icone { width: 18px; height: 18px; }
  &:hover { background: #1E2E5A; }
}

.barre-recherche {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 16px; margin-bottom: 20px;
  background: var(--surface); border: 1px solid var(--bordure); border-radius: var(--rayon-petit);

  .icone { width: 18px; height: 18px; color: var(--texte-secondaire); flex-shrink: 0; }
  input {
    flex: 1; border: none; outline: none; font-size: 14px; background: transparent;
  }
  &:focus-within { border-color: var(--or-marche); }
}

.chargement, .vide { text-align: center; padding: 50px; color: var(--texte-secondaire); }

.liste-produits { padding: 4px 20px; }

.ligne-entete, .ligne-produit {
  display: grid;
  grid-template-columns: 2.2fr 1.2fr 0.9fr 0.8fr 90px;
  align-items: center;
  gap: 12px;

  @media (max-width: 700px) {
    grid-template-columns: 2fr 1fr 70px;
    .cell-categorie { display: none; }
  }
}

.ligne-entete {
  font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: var(--texte-secondaire);
  font-weight: 700; padding: 12px 0; border-bottom: 1px solid var(--bordure);
}

.ligne-produit {
  padding: 10px 0;
  border-bottom: 1px solid var(--bordure);
  &:last-child { border-bottom: none; }
  &.alerte .cell-produit .nom-produit { color: var(--piment); }
}

.cell-produit {
  display: flex; align-items: center; gap: 10px; min-width: 0;
  .miniature { width: 36px; height: 36px; border-radius: 8px; object-fit: cover; background: var(--fond-app); flex-shrink: 0; }
  .nom-produit { font-weight: 600; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}

.cell-categorie { font-size: 13px; color: var(--texte-secondaire); }
.cell-prix { font-family: var(--police-chiffres); font-weight: 700; font-size: 14px; }
.cell-stock .tampon { font-size: 11px; padding: 4px 10px; }

.cell-actions {
  display: flex; gap: 6px; justify-content: flex-end;
}

.btn-icone-action {
  width: 32px; height: 32px; border: none; border-radius: 8px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  background: var(--indigo-doux); color: var(--indigo-encre);
  .icone { width: 16px; height: 16px; }
  &:hover { background: #DCE2F2; }
  &.danger { background: var(--piment-doux); color: var(--piment); &:hover { background: #F8D9D1; } }
}

.modal-fond { position: fixed; inset: 0; background: rgba(22,35,74,0.4); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 20px; }
.modal-contenu {
  background: var(--surface); padding: 26px; border-radius: var(--rayon); max-width: 380px; width: 100%;
  h3 { margin-top: 0; font-size: 17px; }
  p { color: var(--texte-secondaire); font-size: 14px; }
  .modal-actions { display: flex; gap: 10px; margin-top: 18px; }
  button { flex: 1; padding: 12px; border: none; border-radius: var(--rayon-petit); font-weight: 700; cursor: pointer; font-size: 14px; }
  .btn-annuler { background: var(--fond-app); }
  .btn-confirmer { background: var(--piment); color: white; }
}