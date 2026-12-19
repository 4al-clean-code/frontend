# language: fr
Fonctionnalité: Promotion des fiches conformes
  En tant qu'utilisateur connecté
  Je souhaite que les fiches conformes passent au niveau supérieur
  Afin d'espacer la revue des modules qui restent conformes

  Scénario: Une fiche conforme passe du niveau 1 au niveau 2
    Étant donné que je suis connecté à l'application
    Et que j'ai créé une fiche pour le module "src/order/OrderService.ts" avec la métrique "Couverture de test" et un seuil de 80
    Et que la fiche "src/order/OrderService.ts" est au "Niveau 1"
    Quand je démarre la session du jour
    Et que je revois la fiche "src/order/OrderService.ts" avec une mesure de 85
    Alors la revue indique que la fiche passe du "Niveau 1" au "Niveau 2"
    Et la fiche "src/order/OrderService.ts" est au "Niveau 2" dans la liste des fiches
