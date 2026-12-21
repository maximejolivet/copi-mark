# Garde-Copie - Vos documents, réservés à leur destinataire

Garde-Copie ajoute un filigrane à vos copies de documents (carte d'identité, justificatifs de domicile, fiches de paie...) **directement dans votre navigateur**. Aucun fichier n'est envoyé sur un serveur.

## Pourquoi un filigrane ?

Quand vous envoyez la copie d'une pièce d'identité pour un dossier de location ou une démarche, un filigrane du type « Document destiné uniquement à la location - agence X - 21/12/2026 » rend sa réutilisation frauduleuse beaucoup plus difficile.

Un filigrane est un moyen de **dissuasion**, pas une protection absolue : il complique la réutilisation d'un document, il ne la rend pas impossible.

## Ce qui distingue Garde-Copie

- **Traitement 100 % local** : le rendu des PDF et des images se fait dans votre navigateur grâce à [PDF.js](https://mozilla.github.io/pdf.js/) (Mozilla), utilisé directement et via [react-pdf](https://github.com/wojtekmaj/react-pdf) pour l'aperçu.
- **Zéro transfert** : vos documents ne quittent jamais votre appareil.
- **Open source** : le code est public et vérifiable.

## Développement

Stack : Next.js (export statique), TailwindCSS, PDF.js, react-pdf.

```bash
npm install
npm run dev
```

Variable d'environnement optionnelle : `NEXT_PUBLIC_SITE_URL` (URL publique du site, utilisée pour les métadonnées Open Graph).

## Origine du projet et licence

Garde-Copie est un fork de **[Filigraneur](https://github.com/cyberclarence/filigraneur)**, créé par **CyberClarence**. Merci à lui pour le travail d'origine.

Depuis décembre 2026, ce fork est maintenu par [Maxime Jolivet](https://github.com/maximejolivet) et a été modifié par rapport à l'original (changement de nom, textes, et évolutions listées dans l'historique Git).

Le projet est distribué sous licence **GNU Affero General Public License v3.0** - voir le fichier [LICENSE](./LICENSE). Toute version modifiée mise à disposition, y compris via un site web, doit publier son code source sous la même licence.
