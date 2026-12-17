# Partoches • révision 11

## Installation et mise à jour

Sauvegarder le déploiement précédent. Publier tout le contenu du dossier, y compris vendor, sur un serveur HTTPS, au même emplacement que la version précédente. Ouvrir la page en ligne puis fermer et rouvrir l’application pour activer le nouveau cache. Éviter de vider les données du site, qui contiennent les annotations et les listes. L’ouverture directe du fichier HTML ne permet pas l’installation de la PWA.

## En répétition

- Dans Répertoire, toucher le titre pour lire la partition. Ajouter et Retirer modifient la liste en préparation. Dans Setlists, ＋ ajoute une autre occurrence et ✕ retire une occurrence. Enregistrer pour conserver les changements. L’étoile de l’alphabet réaffiche tous les titres.
- Dossier récursif utilise le sélecteur natif puis, si nécessaire, le sélecteur de répertoire du navigateur. Sur les appareils sans cette option, utiliser Fichiers ou Photos. Après une relance, les fichiers importés par sélection simple peuvent devoir être sélectionnés à nouveau.
- Sur petit écran, balayer horizontalement les barres pour atteindre les autres commandes. Menu ouvre la liste de lecture. Un toucher sur la page en mode lecture masque ou réaffiche les commandes.
- Dessin ouvre la palette. Choisir le stylo, le surligneur, la gomme, le texte ou une forme. Faire glisser pour définir une forme ou toucher la page pour saisir du texte. La taille règle aussi le texte. Les flèches courbes annulent et rétablissent jusqu’à 40 opérations pendant la consultation du morceau. ♲ efface le document après confirmation. ✓ quitte le dessin.
- Les annotations sont des calques bitmap locaux. Elles ne modifient pas les fichiers d’origine. Elles restent liées au nom du fichier et au numéro de page. Donner des noms distincts aux partitions pour éviter les confusions entre dossiers. Le stockage du navigateur est limité.

## Analyse technique

L’ancien HTML embarquait le programme alors qu’une seconde copie JavaScript restait inutilisée. index.js est maintenant le point d’entrée unique. annotations.js regroupe le dessin par événements de pointeur, les coordonnées après rotation et la sauvegarde. controls.css définit les adaptations tactiles. Une seule instance Sortable gère la liste en préparation. Les formats existants des listes, des annotations et de la base de dossiers sont conservés.

Les deux commandes de dossier appelaient la même fonction. Leur fusion inclut la suppression du code de démarrage qui cherchait l’ancien bouton sur Safari. Le flou des en-têtes a été supprimé, leur priorité d’affichage renforcée et leur état tactile réinitialisé à l’ouverture. La cause exacte du voile sur iPad reste à confirmer sur matériel.

Le cache v11 inclut les scripts locaux PDF.js 3.4.120, Sortable 1.15.0 et Tailwind. Les polices distantes restent facultatives. La mise en cache de l’interface ne sauvegarde pas la bibliothèque musicale.

## Vérification sur appareil

Tester sous Safari et depuis l’écran d’accueil, en portrait et paysage. Vérifier les marges système, le zoom, le stylet, le défilement automatique, le retour au menu et la restauration des autorisations. Contrôler les grandes partitions et le stockage disponible avant un concert.
