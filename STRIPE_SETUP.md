# Configuration Stripe pour KPSULL

Ce guide explique comment configurer Stripe pour les paiements d'abonnement créateur.

## 1. Installation de Stripe CLI

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Ou télécharger depuis https://stripe.com/docs/stripe-cli
```

## 2. Connexion à Stripe

```bash
stripe login
```

## 3. Création des produits et prix

```bash
# Exécuter le script de création des produits
node scripts/create-stripe-products.js
```

Cela créera :
- Un produit "KPSULL Creator Subscription"
- Un prix mensuel de 100€
- Un prix annuel de 1000€

## 4. Configuration des variables d'environnement

Ajoutez les variables suivantes à votre fichier `.env` :

```env
# Clés Stripe (récupérées depuis le dashboard Stripe)
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# Produits et prix (créés par le script)
STRIPE_PRODUCT_ID="prod_..."
STRIPE_MONTHLY_PRICE_ID="price_..."
STRIPE_ANNUAL_PRICE_ID="price_..."
```

## 5. Configuration des webhooks

### En développement local

```bash
# Lancer le tunnel webhook
node scripts/setup-stripe-webhooks.js
```

Cela créera un tunnel vers `http://localhost:5173/api/webhooks/stripe` et vous donnera le `STRIPE_WEBHOOK_SECRET`.

### En production

1. Allez dans le dashboard Stripe > Webhooks
2. Créez un nouveau webhook pointant vers `https://votre-domaine.com/api/webhooks/stripe`
3. Sélectionnez ces événements :
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copiez le secret webhook dans `STRIPE_WEBHOOK_SECRET`

## 6. Test du flux complet

1. Démarrez le serveur : `pnpm dev`
2. Lancez le tunnel webhook : `node scripts/setup-stripe-webhooks.js`
3. Allez sur `/auth/register/creator`
4. Remplissez le formulaire et choisissez un abonnement
5. Vous serez redirigé vers Stripe Checkout
6. Utilisez une carte de test : `4242 4242 4242 4242`
7. Après le paiement, vous serez redirigé vers la page de succès

## Cartes de test Stripe

- **Succès** : `4242 4242 4242 4242`
- **Échec** : `4000 0000 0000 0002`
- **3D Secure** : `4000 0025 0000 3155`

## Événements webhook gérés

- `checkout.session.completed` : Création de l'abonnement après paiement réussi
- `customer.subscription.updated` : Mise à jour du statut de l'abonnement
- `customer.subscription.deleted` : Annulation de l'abonnement
- `invoice.payment_failed` : Échec de paiement

## Dépannage

### Webhook non reçu
- Vérifiez que le tunnel est actif
- Vérifiez l'URL du webhook dans le dashboard Stripe
- Vérifiez les logs du serveur

### Erreur de signature
- Vérifiez que `STRIPE_WEBHOOK_SECRET` est correct
- Redémarrez le tunnel webhook si nécessaire

### Produit non trouvé
- Vérifiez que les `price_id` sont corrects
- Relancez le script de création des produits