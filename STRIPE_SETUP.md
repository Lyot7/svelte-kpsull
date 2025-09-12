# 🚀 Guide de configuration Stripe pour KPSULL

## 📋 **Étapes de configuration**

### **1. Créer un compte Stripe**

1. Allez sur [stripe.com](https://stripe.com)
2. Créez un compte développeur
3. Activez le mode test (vous verrez "Test mode" en haut à droite)

### **2. Récupérer les clés API**

1. Dans le dashboard Stripe, allez dans **Développeurs > Clés API**
2. Copiez les clés suivantes :
   - **Clé publique** (commence par `pk_test_...`)
   - **Clé secrète** (commence par `sk_test_...`)

### **3. Configurer les variables d'environnement**

Créez un fichier `.env` à la racine du projet :

```bash
# Configuration Stripe
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # Voir section webhooks
PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..." # Même valeur que STRIPE_PUBLIC_KEY

# Autres variables...
DATABASE_URL="postgresql://root:mysecretpassword@localhost:5432/local"
# ... etc
```

### **4. Configurer les webhooks**

1. Dans Stripe Dashboard, allez dans **Développeurs > Webhooks**
2. Cliquez sur **"Ajouter un endpoint"**
3. URL : `http://localhost:5174/api/payments/webhook` (ou votre domaine)
4. Sélectionnez ces événements :
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copiez le **Secret du webhook** (commence par `whsec_...`)

### **5. Tester les paiements**

#### **Cartes de test Stripe :**

- **Succès** : `4242 4242 4242 4242`
- **Échec** : `4000 0000 0000 0002`
- **3D Secure** : `4000 0025 0000 3155`

**Informations de test :**
- Date d'expiration : n'importe quelle date future
- CVC : n'importe quel code à 3 chiffres
- Code postal : n'importe quel code postal

### **6. Intégration dans l'application**

Le composant `StripePayment.svelte` est déjà créé et prêt à être utilisé :

```svelte
<script>
  import StripePayment from '$ui/components/StripePayment.svelte';
  import { page } from '$app/stores';
  
  $: user = $page.data.user;
</script>

<StripePayment 
  {user}
  onSuccess={() => {
    // Rediriger vers la page de confirmation
    window.location.href = '/orders?payment=success';
  }}
  onError={(error) => {
    console.error('Erreur paiement:', error);
    // Afficher un message d'erreur
  }}
/>
```

### **7. Structure des fichiers créés**

```
src/
├── lib/
│   ├── server/
│   │   └── stripe.ts          # Configuration serveur Stripe
│   └── client/
│       └── stripe.ts          # Configuration client Stripe
├── routes/
│   └── api/
│       └── payments/
│           ├── create-payment-intent/
│           │   └── +server.ts # Créer un intent de paiement
│           └── webhook/
│               └── +server.ts # Traiter les webhooks Stripe
└── ui/
    └── components/
        └── StripePayment.svelte # Composant de paiement
```

### **8. Fonctionnalités implémentées**

✅ **Paiements sécurisés** avec Stripe Elements  
✅ **Commission KPSULL** de 5% automatiquement ajoutée  
✅ **Webhooks** pour traiter les paiements réussis/échoués  
✅ **Création automatique** des commandes en base de données  
✅ **Vidage du panier** après paiement réussi  
✅ **Interface utilisateur** moderne et responsive  

### **9. Prochaines étapes**

- [ ] Ajouter la gestion des adresses de livraison
- [ ] Implémenter les abonnements créateurs
- [ ] Ajouter la gestion des remboursements
- [ ] Configurer Stripe en mode production
- [ ] Ajouter des tests automatisés

### **10. Sécurité**

⚠️ **Important :**
- Ne jamais exposer la clé secrète côté client
- Toujours vérifier les webhooks avec la signature
- Utiliser HTTPS en production
- Valider tous les montants côté serveur

### **11. Support**

- [Documentation Stripe](https://stripe.com/docs)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Webhooks Stripe](https://stripe.com/docs/webhooks)

---

🎉 **Votre système de paiement Stripe est maintenant configuré !**
