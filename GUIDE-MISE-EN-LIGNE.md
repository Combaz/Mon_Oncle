# Mettre « Mon Oncle » en ligne (GitHub Pages, gratuit)

Durée : 10 minutes environ. Tout se fait dans le navigateur de l'ordinateur, sans rien installer.

## 1. Créer le compte GitHub
1. Aller sur https://github.com/signup et créer un compte gratuit.
2. Retenir son **nom d'utilisateur** (par ex. `julien-c`). L'adresse de l'app sera :
   `https://NOM-UTILISATEUR.github.io/mon-oncle/`

## 2. Créer le dépôt
1. En haut à droite : **+** › **New repository**.
2. Repository name : `mon-oncle` (exactement).
3. Cocher **Public**, puis cliquer **Create repository**.

## 3. Envoyer les fichiers
1. Sur la page du dépôt, cliquer le lien **uploading an existing file**.
2. Ouvrir le dossier `D:\Mes apps\Tonton\mon-oncle` dans l'explorateur Windows.
   - Vérifier que `fonts` contient bien un sous-dossier `pdf` : il sert à fabriquer le livre de Laurent.
3. Sélectionner **tout son contenu** (Ctrl + A : `index.html`, `sw.js`, `manifest.webmanifest`, et les dossiers `css`, `js`, `fonts`, `icons`) et le **glisser** dans la page GitHub.
   - Important : glisser le *contenu* du dossier, pas le dossier `mon-oncle` lui-même.
4. Attendre la fin du chargement, puis cliquer **Commit changes**.

## 4. Activer la publication
1. Dans le dépôt : **Settings** › **Pages** (menu de gauche).
2. Source : **Deploy from a branch** ; Branch : **main** et dossier **/ (root)** ; **Save**.
3. Patienter 1 à 2 minutes, puis recharger : l'adresse s'affiche en haut de la page.
4. Vérifier sur son propre téléphone que l'adresse ouvre bien l'app.

## 5. Le QR code
Envoyer l'adresse à Claude : il génère l'image du QR code à coller sur la carte.
(Ou bien n'importe quel générateur de QR code gratuit en ligne, avec cette adresse.)

## 6. Côté tonton (Android)
1. Scanner le QR code avec l'appareil photo : la page s'ouvre dans Chrome.
2. Toucher **Installer** (bannière ou bouton « Installer Mon Oncle » de l'accueil),
   ou bien le menu **⋮** › **Ajouter à l'écran d'accueil**.
3. L'icône « Mon Oncle » apparaît sur le téléphone. Ensuite, l'app fonctionne même sans Internet.

## Faire une mise à jour plus tard
1. Modifier les fichiers, puis dans `sw.js` changer la ligne `VERSION` (par ex. `v2.0.1`).
2. Renvoyer les fichiers modifiés sur GitHub (même méthode, ils remplacent les anciens).
3. À l'ouverture suivante, l'app de tonton propose « Nouvelle bobine ! Recharger ». Ses données sont conservées.

## Bon à savoir
- Les textes, mots inventés et la progression restent **sur son téléphone** (rien n'est envoyé sur Internet).
- En cas de changement de téléphone : Réglages › **Sauvegarder mes archives**, puis **Restaurer** sur le nouveau.
- Le secret du Frébugue : des empreintes apparaissent dans le hall (une par jour au plus), puis des indices dans les jeux, une affiche « Recherché » au Saloon des défis… La première trace se révèle quand il écrit « Frébugue » dans son dictionnaire ; la fiche complète (avec un mot de Julien) arrive au rang Légende du 7ᵉ art (3 000 tickets).
- Le tournage : chaque partie jouée, gagnée ou perdue, rapporte un ingrédient ; 2 ou 3 parties ouvrent la scène suivante. Rien n'oblige à attendre entre deux scènes. À la fin, le bouton « Créer le PDF » fabrique le livre, même sans Internet.
- La sauvegarde des archives contient aussi les nouvelles, terminées ou en cours.
