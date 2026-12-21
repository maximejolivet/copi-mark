# Backlog

Garde-Copie reste un outil de filigrane 100 % local. Chaque idée ci-dessous doit pouvoir tourner dans le navigateur, sans envoi de fichier.

## Déjà en place

- Filigrane de texte sur images et PDF, page par page
- Couleur, opacité et répétition du filigrane réglables
- Aperçu PDF avec zoom et navigation page par page
- Téléchargement du document filigrané (pages empilées en une image PNG)

## À évaluer

Idées tirées d'une liste de fonctions d'outils PDF. Rien n'est décidé.

### Pages et structure
- [ ] **Fusionner des PDF** : combiner plusieurs fichiers et choisir leur ordre.
- [ ] **Diviser un PDF** : extraire une plage de pages, isoler une page, ou produire un PDF par page.
- [ ] **Organiser un PDF** : réordonner, supprimer ou ajouter des pages.
- [ ] **Faire pivoter** : tourner une ou plusieurs pages, ou un ou plusieurs fichiers.
- [ ] **Rogner** : réduire les marges, ou rogner une zone choisie sur tout le document ou sur une partie.
- [ ] **Numéros de page** : position, taille, format et police.

### Contenu
- [ ] **Filigrane, options avancées** : position, police, et filigrane en image (logo, tampon).
- [ ] **Modifier un PDF** : ajouter du texte, des images, des formes ou des annotations manuscrites.
- [ ] **Formulaires PDF** : détecter les champs, en ajouter, ou remplir un formulaire existant.
- [x] **Signer** : signature manuscrite ou image de signature, à apposer soi-même. Pas de signature électronique avec tiers, qui demande un serveur.
- [ ] **Censurer** : supprimer réellement le texte et les images sous la zone, pas seulement la masquer. Un simple aplat laisse le contenu récupérable.

### Sécurité
- [ ] **Protéger par mot de passe** : chiffrer le PDF.
- [ ] **Déverrouiller** : retirer le mot de passe d'un PDF dont l'utilisateur connaît le mot de passe.
- [ ] **Comparer deux PDF** : affichage côte à côte et mise en évidence des différences.

### Non retenu pour l'instant
- [ ] **Numériser au format PDF** : demande un accès matériel (scanner, caméra). Hors de portée d'un navigateur sans permission explicite.
- [ ] **Compresser** : possible, mais le rendu en canvas dégrade déjà la qualité. À évaluer avant tout engagement.

## Technique

- [ ] Choisir la cible de déploiement (export statique actuel, ou autre hébergement).
- [ ] Copier les polices standard de pdf.js pour les PDF à polices non intégrées (erreur 404 `LiberationSans-Regular.ttf` en console).
- [ ] Ajouter des tests unitaires sur la logique de rendu (`lib/watermark`).
- [ ] Choisir une bibliothèque de manipulation PDF (par exemple `pdf-lib`) pour les fonctions d'écriture ci-dessus. `pdfjs-dist` ne sait que lire et afficher.
