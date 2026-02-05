# Page d'Accueil ZenoCloud

## Modifications apportées

### 1. Nouveau composant AccueilComponent
- **Fichier**: `src/app/components/accueil/accueil.component.ts`
- **Template**: `src/app/components/accueil/accueil.component.html`
- **Styles**: `src/app/components/accueil/accueil.component.css`

### 2. Design moderne inspiré de DriveStorage
La nouvelle page d'accueil reprend les éléments visuels des captures d'écran fournies :

#### Header
- Logo ZenoCloud avec navigation
- Boutons "Se connecter" et "Créer un compte"

#### Section Hero
- Titre principal : "Votre espace de stockage personnel"
- Description de la plateforme
- Boutons d'action : "Commencer gratuitement", "Installer l'App", "Se connecter"
- Dégradé de couleur moderne (bleu/violet)

#### Section Fonctionnalités
- 3 cartes de fonctionnalités principales :
  1. **Organisation intelligente** (icône dossier bleu)
  2. **Upload rapide** (icône upload vert)
  3. **Sécurité avancée** (icône cadenas violet)

#### Section Call-to-Action
- "Prêt à commencer ?"
- Boutons d'action avec dégradé
- Arrière-plan avec dégradé bleu/violet

#### Footer
- Logo ZenoCloud
- Copyright 2025

### 3. Modifications des routes
- **Fichier**: `src/app/app.routes.ts`
- Ajout de la route `/accueil` avec le composant AccueilComponent
- Redirection par défaut vers `/accueil` au lieu de `/connexion`

### 4. Mise à jour du titre
- **Fichier**: `src/index.html`
- Titre changé de "GestionnaireFichiers" à "ZenoCloud - Votre espace de stockage personnel"

### 5. Styles globaux
- **Fichier**: `src/styles.css`
- Mise à jour de la police et des couleurs pour correspondre au nouveau design
- Ajout du smooth scrolling

## Fonctionnalités de la page d'accueil

### Navigation
- Bouton "Se connecter" → redirige vers `/connexion`
- Bouton "Créer un compte" → redirige vers `/inscription`
- Scroll fluide vers la section fonctionnalités

### Design responsive
- Adaptation mobile avec breakpoints à 768px et 480px
- Grille flexible pour les cartes de fonctionnalités
- Boutons qui s'adaptent à la taille d'écran

### Couleurs et thème
- Couleur primaire : #4f46e5 (bleu indigo)
- Dégradés modernes
- Ombres subtiles
- Animations au survol

## Logo
Le logo ZenoCloud est utilisé depuis le fichier `public/ZenoCloud-logo.png` existant.

## Comment tester
1. Lancer l'application : `npm start`
2. Ouvrir http://localhost:4200
3. La page d'accueil ZenoCloud s'affiche par défaut
4. Tester la navigation vers les pages de connexion/inscription

## Prochaines étapes possibles
- Ajouter des animations d'entrée
- Intégrer des témoignages clients
- Ajouter une section de tarification
- Optimiser les images et performances