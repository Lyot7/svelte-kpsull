import 'dotenv/config';
import { db } from './index.js';
import { category, user, product, order, orderItem, address, subscription as subscriptionTable } from './schema.js';
import { hashPassword } from '../auth';

export async function seedDatabase() {
  console.log('🌱 Seeding database...');

  try {
    // Catégories principales
    const vetementsCategory = await db.insert(category).values({
      name: '👕 Vêtements',
      type: 'vetements',
      slug: 'vetements'
    }).returning({ id: category.id });

    const chaussuresCategory = await db.insert(category).values({
      name: '🥿 Chaussures',
      type: 'accessoire',
      slug: 'chaussures'
    }).returning({ id: category.id });

    const accessoiresCategory = await db.insert(category).values({
      name: '🎒 Accessoires',
      type: 'accessoire',
      slug: 'accessoires'
    }).returning({ id: category.id });

    console.log('✅ Catégories principales créées');

    // Sous-catégories pour Vêtements
    await db.insert(category).values([
      {
        name: 'Hauts (t-shirts, chemises, pulls, sweats…)',
        type: 'vetements',
        parentId: vetementsCategory[0].id,
        slug: 'vetements-hauts'
      },
      {
        name: 'Bas (pantalons, jeans, jupes, shorts…)',
        type: 'vetements',
        parentId: vetementsCategory[0].id,
        slug: 'vetements-bas'
      },
      {
        name: 'Robes & Combinaisons',
        type: 'vetements',
        parentId: vetementsCategory[0].id,
        slug: 'vetements-robes'
      },
      {
        name: 'Vestes & Manteaux',
        type: 'vetements',
        parentId: vetementsCategory[0].id,
        slug: 'vetements-vestes'
      },
      {
        name: 'Sous-vêtements & Pyjamas',
        type: 'vetements',
        parentId: vetementsCategory[0].id,
        slug: 'vetements-sous-vetements'
      }
    ]);

    console.log('✅ Sous-catégories Vêtements créées');

    // Sous-catégories pour Chaussures
    await db.insert(category).values([
      {
        name: 'Sneakers',
        type: 'accessoire',
        parentId: chaussuresCategory[0].id,
        slug: 'chaussures-sneakers'
      },
      {
        name: 'Bottes & Bottines',
        type: 'accessoire',
        parentId: chaussuresCategory[0].id,
        slug: 'chaussures-bottes'
      },
      {
        name: 'Sandales & Claquettes',
        type: 'accessoire',
        parentId: chaussuresCategory[0].id,
        slug: 'chaussures-sandales'
      },
      {
        name: 'Chaussures habillées',
        type: 'accessoire',
        parentId: chaussuresCategory[0].id,
        slug: 'chaussures-habillees'
      },
      {
        name: 'Chaussures de sport',
        type: 'accessoire',
        parentId: chaussuresCategory[0].id,
        slug: 'chaussures-sport'
      }
    ]);

    console.log('✅ Sous-catégories Chaussures créées');

    // Sous-catégories pour Accessoires
    await db.insert(category).values([
      {
        name: 'Sacs (à main, à dos, bananes…)',
        type: 'accessoire',
        parentId: accessoiresCategory[0].id,
        slug: 'accessoires-sacs'
      },
      {
        name: 'Ceintures',
        type: 'accessoire',
        parentId: accessoiresCategory[0].id,
        slug: 'accessoires-ceintures'
      },
      {
        name: 'Chapeaux, casquettes, bonnets',
        type: 'accessoire',
        parentId: accessoiresCategory[0].id,
        slug: 'accessoires-chapeaux'
      },
      {
        name: 'Écharpes, gants',
        type: 'accessoire',
        parentId: accessoiresCategory[0].id,
        slug: 'accessoires-echarpes'
      },
      {
        name: 'Bijoux & montres',
        type: 'accessoire',
        parentId: accessoiresCategory[0].id,
        slug: 'accessoires-bijoux'
      }
    ]);

    console.log('✅ Sous-catégories Accessoires créées');

    // Créer des utilisateurs de test
    const passwordHash = await hashPassword('password123');

    const creators = await db.insert(user).values([
      {
        id: 'creator-123',
        email: 'marie@kpsull.com',
        hashedPassword: passwordHash,
        role: 'creator',
        firstName: 'Marie',
        lastName: 'Dubois',
        phone: '+33123456789',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        isEmailVerified: true
      },
      {
        id: 'creator-456',
        email: 'pierre@kpsull.com',
        hashedPassword: passwordHash,
        role: 'creator',
        firstName: 'Pierre',
        lastName: 'Martin',
        phone: '+33123456790',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        isEmailVerified: true
      },
      {
        id: 'creator-789',
        email: 'sophie@kpsull.com',
        hashedPassword: passwordHash,
        role: 'creator',
        firstName: 'Sophie',
        lastName: 'Leroy',
        phone: '+33123456791',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        isEmailVerified: true
      },
      {
        id: 'creator-101',
        email: 'thomas@kpsull.com',
        hashedPassword: passwordHash,
        role: 'creator',
        firstName: 'Thomas',
        lastName: 'Bernard',
        phone: '+33123456792',
        isEmailVerified: true
      },
      {
        id: 'creator-202',
        email: 'laura@kpsull.com',
        hashedPassword: passwordHash,
        role: 'creator',
        firstName: 'Laura',
        lastName: 'Petit',
        phone: '+33123456793',
        isEmailVerified: true
      }
    ]).returning({ id: user.id });

    const clientUser = await db.insert(user).values({
      id: 'client-456',
      email: 'client@kpsull.com',
      hashedPassword: passwordHash,
      role: 'client',
      firstName: 'Jean',
      lastName: 'Martin',
      phone: '+33987654321',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      isEmailVerified: true
    }).returning({ id: user.id });

    console.log('✅ Utilisateurs créés');

    // Créer des adresses pour tous les créateurs
  
    await db.insert(address).values([
      {
        userId: creators[0].id,
        street: '123 Rue de la Création',
        city: 'Paris',
        postalCode: '75001',
        country: 'France',
        isDefault: true
      },
      {
        userId: creators[1].id,
        street: '456 Avenue des Artisans',
        city: 'Lyon',
        postalCode: '69001',
        country: 'France',
        isDefault: true
      },
      {
        userId: creators[2].id,
        street: '789 Boulevard du Style',
        city: 'Marseille',
        postalCode: '13001',
        country: 'France',
        isDefault: true
      },
      {
        userId: creators[3].id,
        street: '321 Rue de la Mode',
        city: 'Toulouse',
        postalCode: '31000',
        country: 'France',
        isDefault: true
      },
      {
        userId: creators[4].id,
        street: '654 Place des Créateurs',
        city: 'Nice',
        postalCode: '06000',
        country: 'France',
        isDefault: true
      }
    ]).returning({ id: address.id });

    const clientAddress = await db.insert(address).values({
      userId: clientUser[0].id,
      street: '456 Avenue du Client',
      city: 'Lyon',
      postalCode: '69001',
      country: 'France',
      isDefault: true
    }).returning({ id: address.id });

    console.log('✅ Adresses créées');

    // Récupérer toutes les catégories pour les produits
    const allCategories = await db.select().from(category);
    const categoryMap = allCategories.reduce((acc, cat) => {
      acc[cat.slug] = cat;
      return acc;
    }, {} as Record<string, typeof allCategories[0]>);

    // Créer des produits pour chaque sous-catégorie
    const products = await db.insert(product).values([
      // VÊTEMENTS - HAUTS
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['vetements-hauts'].id,
        name: 'T-shirt Coton Bio Écologique',
        description: 'T-shirt en coton bio 100% naturel, fabriqué à la main avec des techniques traditionnelles. Confortable et durable.',
        price: '29.99',
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center'],
        stock: 50,
        isActive: true,
        slug: 't-shirt-coton-bio-ecologique'
      },
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['vetements-hauts'].id,
        name: 'Chemise Linen Vintage',
        description: 'Chemise en lin naturel, style vintage avec des détails artisanaux. Parfaite pour un look décontracté et élégant.',
        price: '79.99',
        images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'chemise-linen-vintage'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['vetements-hauts'].id,
        name: 'Pull Laine Mérinos',
        description: 'Pull en laine mérinos 100% naturelle, tricoté à la main. Chaleur et douceur exceptionnelles.',
        price: '129.99',
        images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop&crop=center'],
        stock: 20,
        isActive: true,
        slug: 'pull-laine-merinos'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['vetements-hauts'].id,
        name: 'Sweat à Capuche Artisanal',
        description: 'Sweat à capuche en coton bio, brodé à la main avec des motifs uniques. Confort et style garantis.',
        price: '59.99',
        images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'sweat-capuche-artisanal'
      },

      // VÊTEMENTS - BAS
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['vetements-bas'].id,
        name: 'Jean Écologique Recyclé',
        description: 'Jean fabriqué avec du denim recyclé et des techniques de teinture naturelle. Style vintage et respectueux de l\'environnement.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'jean-ecologique-recycle'
      },
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['vetements-bas'].id,
        name: 'Pantalon Cargo Éthique',
        description: 'Pantalon cargo en coton bio avec poches multiples. Conçu pour l\'aventure et le quotidien.',
        price: '95.99',
        images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop&crop=center'],
        stock: 28,
        isActive: true,
        slug: 'pantalon-cargo-ethique'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['vetements-bas'].id,
        name: 'Jupe Midi Bohème',
        description: 'Jupe midi en lin naturel avec imprimé floral artisanal. Style bohème et féminin.',
        price: '65.99',
        images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop&crop=center'],
        stock: 22,
        isActive: true,
        slug: 'jupe-midi-boheme'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['vetements-bas'].id,
        name: 'Short Denim Vintage',
        description: 'Short en denim vintage recyclé, coupé et customisé à la main. Look unique et tendance.',
        price: '45.99',
        images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'short-denim-vintage'
      },

      // VÊTEMENTS - ROBES
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['vetements-robes'].id,
        name: 'Robe Midi Élégante',
        description: 'Robe midi en soie naturelle, coupée sur mesure. Parfaite pour les occasions spéciales.',
        price: '199.99',
        images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop&crop=center'],
        stock: 15,
        isActive: true,
        slug: 'robe-midi-elegante'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['vetements-robes'].id,
        name: 'Robe d\'Été Bohème',
        description: 'Robe d\'été en coton bio avec motifs floraux. Légère et confortable pour les beaux jours.',
        price: '75.99',
        images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'robe-ete-boheme'
      },

      // VÊTEMENTS - VESTES
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['vetements-vestes'].id,
        name: 'Veste en Cuir Véritable',
        description: 'Veste en cuir véritable tanné naturellement, cousue à la main. Style intemporel et durable.',
        price: '299.99',
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop&crop=center'],
        stock: 12,
        isActive: true,
        slug: 'veste-cuir-veritable'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['vetements-vestes'].id,
        name: 'Blouson Denim Artisanal',
        description: 'Blouson en denim recyclé avec broderies artisanales. Style vintage et unique.',
        price: '119.99',
        images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center'],
        stock: 18,
        isActive: true,
        slug: 'blouson-denim-artisanal'
      },

      // VÊTEMENTS - SOUS-VÊTEMENTS
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['vetements-sous-vetements'].id,
        name: 'Pyjama Coton Bio',
        description: 'Pyjama en coton bio 100% naturel, confortable pour un sommeil réparateur.',
        price: '49.99',
        images: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'pyjama-coton-bio'
      },

      // CHAUSSURES - SNEAKERS
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['chaussures-sneakers'].id,
        name: 'Sneakers Écologiques',
        description: 'Sneakers fabriquées avec des matériaux recyclés et des semelles en caoutchouc naturel.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'sneakers-ecologiques'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['chaussures-sneakers'].id,
        name: 'Baskets Artisanales',
        description: 'Baskets cousues à la main avec des matériaux durables. Style unique et confortable.',
        price: '129.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'baskets-artisanales'
      },
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['chaussures-sneakers'].id,
        name: 'Sneakers Coton Bio',
        description: 'Sneakers en coton bio avec semelles en caoutchouc naturel, confort et style.',
        price: '79.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'sneakers-coton-bio'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['chaussures-sneakers'].id,
        name: 'Baskets Vintage',
        description: 'Baskets style vintage en toile recyclée, parfaites pour un look rétro.',
        price: '99.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'baskets-vintage'
      },

      // CHAUSSURES - BOTTES
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['chaussures-bottes'].id,
        name: 'Bottes en Cuir Véritable',
        description: 'Bottes en cuir véritable tanné naturellement, parfaites pour l\'automne et l\'hiver.',
        price: '199.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 20,
        isActive: true,
        slug: 'bottes-cuir-veritable'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['chaussures-bottes'].id,
        name: 'Bottines Vintage',
        description: 'Bottines style vintage en cuir recyclé, élégantes et confortables.',
        price: '149.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 22,
        isActive: true,
        slug: 'bottines-vintage'
      },
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['chaussures-bottes'].id,
        name: 'Bottes de Randonnée',
        description: 'Bottes de randonnée en cuir et toile, parfaites pour les aventures en plein air.',
        price: '179.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 18,
        isActive: true,
        slug: 'bottes-randonnee'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['chaussures-bottes'].id,
        name: 'Bottines Artisanales',
        description: 'Bottines fabriquées à la main en cuir véritable, style unique et confortable.',
        price: '169.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 15,
        isActive: true,
        slug: 'bottines-artisanales'
      },

      // CHAUSSURES - SANDALES
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['chaussures-sandales'].id,
        name: 'Sandales Éthiques',
        description: 'Sandales fabriquées avec des matériaux éthiques et durables, parfaites pour l\'été.',
        price: '69.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'sandales-ethiques'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['chaussures-sandales'].id,
        name: 'Sandales Cuir Artisanal',
        description: 'Sandales en cuir véritable fabriquées à la main, confort et élégance.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'sandales-cuir-artisanal'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['chaussures-sandales'].id,
        name: 'Claquettes Écologiques',
        description: 'Claquettes en caoutchouc naturel recyclé, parfaites pour la plage.',
        price: '39.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'claquettes-ecologiques'
      },

      // CHAUSSURES - HABILLÉES
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['chaussures-habillees'].id,
        name: 'Escarpins Artisanaux',
        description: 'Escarpins en cuir véritable, fabriqués à la main par des artisans locaux.',
        price: '179.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 15,
        isActive: true,
        slug: 'escarpins-artisanaux'
      },
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['chaussures-habillees'].id,
        name: 'Derbies Cuir Véritable',
        description: 'Derbies en cuir véritable, élégants et confortables pour toutes occasions.',
        price: '199.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 12,
        isActive: true,
        slug: 'derbies-cuir-veritable'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['chaussures-habillees'].id,
        name: 'Mocassins Artisanaux',
        description: 'Mocassins fabriqués à la main en cuir véritable, style classique et intemporel.',
        price: '189.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 18,
        isActive: true,
        slug: 'mocassins-artisanaux'
      },

      // CHAUSSURES - SPORT
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['chaussures-sport'].id,
        name: 'Chaussures de Course Écologiques',
        description: 'Chaussures de course fabriquées avec des matériaux recyclés et des semelles biodégradables.',
        price: '159.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 28,
        isActive: true,
        slug: 'chaussures-course-ecologiques'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['chaussures-sport'].id,
        name: 'Baskets de Sport Artisanales',
        description: 'Baskets de sport fabriquées à la main avec des matériaux durables et confortables.',
        price: '139.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 22,
        isActive: true,
        slug: 'baskets-sport-artisanales'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['chaussures-sport'].id,
        name: 'Chaussures de Randonnée',
        description: 'Chaussures de randonnée en cuir et toile, parfaites pour les aventures en montagne.',
        price: '189.99',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop&crop=center'],
        stock: 16,
        isActive: true,
        slug: 'chaussures-randonnee'
      },

      // ACCESSOIRES - SACS
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Sac à Main Artisanal',
        description: 'Sac à main en cuir véritable, cousu à la main par des artisans locaux. Design élégant et fonctionnel.',
        price: '149.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 15,
        isActive: true,
        slug: 'sac-main-artisanal'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Sac à Dos Écologique',
        description: 'Sac à dos fabriqué avec des matériaux recyclés, parfait pour les voyages et le quotidien.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'sac-dos-ecologique'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Sac Banane Vintage',
        description: 'Sac banane style vintage en toile recyclée, idéal pour les sorties décontractées.',
        price: '39.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'sac-banane-vintage'
      },

      // ACCESSOIRES - CEINTURES
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-ceintures'].id,
        name: 'Ceinture en Cuir Véritable',
        description: 'Ceinture en cuir véritable tanné naturellement, boucle en métal recyclé.',
        price: '59.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'ceinture-cuir-veritable'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['accessoires-ceintures'].id,
        name: 'Ceinture Tressée Artisanale',
        description: 'Ceinture tressée à la main avec des matériaux naturels, style unique et original.',
        price: '45.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'ceinture-tressee-artisanale'
      },

      // ACCESSOIRES - CHAPEAUX
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Casquette Bio',
        description: 'Casquette en coton bio avec broderie artisanale, protection UV et style décontracté.',
        price: '29.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 50,
        isActive: true,
        slug: 'casquette-bio'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Béret Artisanal',
        description: 'Béret tricoté à la main en laine naturelle, style français authentique.',
        price: '49.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'beret-artisanal'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Bonnet Laine Mérinos',
        description: 'Bonnet en laine mérinos 100% naturelle, chaleur et douceur exceptionnelles.',
        price: '39.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'bonnet-laine-merinos'
      },

      // ACCESSOIRES - ÉCHARPES
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-echarpes'].id,
        name: 'Écharpe Cachemire',
        description: 'Écharpe en cachemire 100% naturel, douceur et chaleur incomparables.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 20,
        isActive: true,
        slug: 'echarpe-cachemire'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['accessoires-echarpes'].id,
        name: 'Gants Tricotés Main',
        description: 'Gants tricotés à la main en laine naturelle, parfaits pour l\'hiver.',
        price: '34.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'gants-tricotes-main'
      },

      // ACCESSOIRES - BIJOUX
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Collier Artisanal',
        description: 'Collier fabriqué à la main avec des matériaux naturels et des perles artisanales.',
        price: '79.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'collier-artisanal'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Bracelet Éthique',
        description: 'Bracelet fabriqué avec des matériaux éthiques et durables, style minimaliste.',
        price: '45.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'bracelet-ethique'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Montre Artisanale',
        description: 'Montre fabriquée à la main avec un boîtier en bois recyclé et un mouvement suisse.',
        price: '299.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 10,
        isActive: true,
        slug: 'montre-artisanale'
      },

      // ACCESSOIRES - SACS (supplémentaires)
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Sac Bandoulière Cuir',
        description: 'Sac bandoulière en cuir véritable, parfait pour les sorties urbaines.',
        price: '119.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 20,
        isActive: true,
        slug: 'sac-bandouliere-cuir'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Tote Bag Coton Bio',
        description: 'Tote bag en coton bio avec impression artisanale, écologique et stylé.',
        price: '24.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 60,
        isActive: true,
        slug: 'tote-bag-coton-bio'
      },
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Porte-monnaie Cuir',
        description: 'Porte-monnaie en cuir véritable, compact et élégant.',
        price: '49.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 45,
        isActive: true,
        slug: 'porte-monnaie-cuir'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-sacs'].id,
        name: 'Sac de Voyage Vintage',
        description: 'Sac de voyage en toile vintage, parfait pour les aventures.',
        price: '179.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 12,
        isActive: true,
        slug: 'sac-voyage-vintage'
      },

      // ACCESSOIRES - CEINTURES (supplémentaires)
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-ceintures'].id,
        name: 'Ceinture Écologique',
        description: 'Ceinture fabriquée avec des matériaux recyclés, style moderne.',
        price: '35.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 55,
        isActive: true,
        slug: 'ceinture-ecologique'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-ceintures'].id,
        name: 'Ceinture Brodée Artisanale',
        description: 'Ceinture en cuir avec broderies artisanales uniques.',
        price: '69.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 25,
        isActive: true,
        slug: 'ceinture-brodee-artisanale'
      },

      // ACCESSOIRES - CHAPEAUX (supplémentaires)
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Chapeau Panama',
        description: 'Chapeau Panama en paille naturelle, parfait pour l\'été.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 18,
        isActive: true,
        slug: 'chapeau-panama'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Bob Coton Bio',
        description: 'Bob en coton bio avec visière, protection UV et style décontracté.',
        price: '34.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'bob-coton-bio'
      },
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-chapeaux'].id,
        name: 'Foulard Tricoté Main',
        description: 'Foulard tricoté à la main en laine naturelle, chaleur et style.',
        price: '54.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'foulard-tricote-main'
      },

      // ACCESSOIRES - ÉCHARPES (supplémentaires)
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-echarpes'].id,
        name: 'Écharpe Laine Mérinos',
        description: 'Écharpe en laine mérinos 100% naturelle, douceur exceptionnelle.',
        price: '74.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 28,
        isActive: true,
        slug: 'echarpe-laine-merinos'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-echarpes'].id,
        name: 'Gants Cuir Véritable',
        description: 'Gants en cuir véritable, chaleur et élégance pour l\'hiver.',
        price: '89.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 22,
        isActive: true,
        slug: 'gants-cuir-veritable'
      },
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-echarpes'].id,
        name: 'Écharpe Soie Artisanale',
        description: 'Écharpe en soie naturelle avec motifs artisanaux, luxe et raffinement.',
        price: '129.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 15,
        isActive: true,
        slug: 'echarpe-soie-artisanale'
      },

      // ACCESSOIRES - BIJOUX (supplémentaires)
      {
        creatorId: creators[1].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Boucles d\'Oreilles Artisanales',
        description: 'Boucles d\'oreilles fabriquées à la main avec des matériaux naturels.',
        price: '39.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 35,
        isActive: true,
        slug: 'boucles-oreilles-artisanales'
      },
      {
        creatorId: creators[2].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Bague Bois Recyclé',
        description: 'Bague en bois recyclé avec finition naturelle, style unique.',
        price: '29.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 50,
        isActive: true,
        slug: 'bague-bois-recycle'
      },
      {
        creatorId: creators[0].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Pendentif Artisanal',
        description: 'Pendentif fabriqué à la main avec des pierres naturelles.',
        price: '59.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 30,
        isActive: true,
        slug: 'pendentif-artisanal'
      },
      {
        creatorId: creators[3].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Bracelet Perles Naturelles',
        description: 'Bracelet en perles naturelles, style bohème et authentique.',
        price: '34.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 45,
        isActive: true,
        slug: 'bracelet-perles-naturelles'
      },
      {
        creatorId: creators[4].id,
        categoryId: categoryMap['accessoires-bijoux'].id,
        name: 'Collier Minimaliste',
        description: 'Collier minimaliste en métal recyclé, élégance et simplicité.',
        price: '49.99',
        images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&crop=center'],
        stock: 40,
        isActive: true,
        slug: 'collier-minimaliste'
      }
    ]).returning({ id: product.id });

    console.log('✅ Produits créés');

    // Créer des commandes
    const orders = await db.insert(order).values([
      {
        clientId: clientUser[0].id,
        totalAmount: '119.98',
        platformCommission: '5.99',
        shippingCost: '7.99',
        shippingProvider: 'colissimo',
        shippingAddressId: clientAddress[0].id,
        status: 'delivered',
        trackingNumber: 'TRK123456789',
        stripePaymentIntentId: 'pi_test_123456789'
      },
      {
        clientId: clientUser[0].id,
        totalAmount: '149.99',
        platformCommission: '7.50',
        shippingCost: '7.99',
        shippingProvider: 'chronopost',
        shippingAddressId: clientAddress[0].id,
        status: 'shipped',
        trackingNumber: 'TRK987654321',
        stripePaymentIntentId: 'pi_test_987654321'
      },
      {
        clientId: clientUser[0].id,
        totalAmount: '89.99',
        platformCommission: '4.50',
        shippingCost: '7.99',
        shippingProvider: 'mondial_relay',
        shippingAddressId: clientAddress[0].id,
        status: 'pending',
        stripePaymentIntentId: 'pi_test_456789123'
      },
      {
        clientId: clientUser[0].id,
        totalAmount: '199.99',
        platformCommission: '10.00',
        shippingCost: '7.99',
        shippingProvider: 'colissimo',
        shippingAddressId: clientAddress[0].id,
        status: 'delivered',
        trackingNumber: 'TRK111222333',
        stripePaymentIntentId: 'pi_test_111222333'
      },
      {
        clientId: clientUser[0].id,
        totalAmount: '299.99',
        platformCommission: '15.00',
        shippingCost: '7.99',
        shippingProvider: 'chronopost',
        shippingAddressId: clientAddress[0].id,
        status: 'shipped',
        trackingNumber: 'TRK444555666',
        stripePaymentIntentId: 'pi_test_444555666'
      }
    ]).returning({ id: order.id });

    console.log('✅ Commandes créées');

    // Créer des articles de commande
    await db.insert(orderItem).values([
      {
        orderId: orders[0].id,
        productId: products[0].id, // T-shirt Coton Bio
        creatorId: creators[0].id,
        quantity: 2,
        unitPrice: '29.99',
        totalPrice: '59.98'
      },
      {
        orderId: orders[0].id,
        productId: products[4].id, // Jean Écologique
        creatorId: creators[0].id,
        quantity: 1,
        unitPrice: '89.99',
        totalPrice: '89.99'
      },
      {
        orderId: orders[1].id,
        productId: products[12].id, // Sac à Main Artisanal
        creatorId: creators[0].id,
        quantity: 1,
        unitPrice: '149.99',
        totalPrice: '149.99'
      },
      {
        orderId: orders[2].id,
        productId: products[4].id, // Jean Écologique
        creatorId: creators[0].id,
        quantity: 1,
        unitPrice: '89.99',
        totalPrice: '89.99'
      },
      {
        orderId: orders[3].id,
        productId: products[8].id, // Robe Midi Élégante
        creatorId: creators[2].id,
        quantity: 1,
        unitPrice: '199.99',
        totalPrice: '199.99'
      },
      {
        orderId: orders[4].id,
        productId: products[10].id, // Veste en Cuir Véritable
        creatorId: creators[1].id,
        quantity: 1,
        unitPrice: '299.99',
        totalPrice: '299.99'
      }
    ]);

    console.log('✅ Articles de commande créés');

    // Créer des abonnements pour les créateurs
    await db.insert(subscriptionTable).values([
      {
        userId: creators[0].id,
        type: 'monthly',
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        price: '100.00',
        stripeSubscriptionId: 'sub_test_123456789',
        stripeCustomerId: 'cus_test_123456789',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId: creators[1].id,
        type: 'annual',
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 365 jours
        price: '1000.00',
        stripeSubscriptionId: 'sub_test_987654321',
        stripeCustomerId: 'cus_test_987654321',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId: creators[2].id,
        type: 'monthly',
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        price: '100.00',
        stripeSubscriptionId: 'sub_test_456789123',
        stripeCustomerId: 'cus_test_456789123',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    console.log('✅ Abonnement créé');

    console.log('🎉 Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Fonction pour nettoyer et re-seeder
export async function resetDatabase() {
  console.log('🗑️ Cleaning database...');
  
  try {
    // Supprimer dans l'ordre inverse des dépendances
    await db.delete(orderItem);
    await db.delete(order);
    await db.delete(product);
    await db.delete(subscriptionTable);
    await db.delete(address);
    await db.delete(user);
    await db.delete(category);
    console.log('✅ Database cleaned');
    
    await seedDatabase();
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    throw error;
  }
}

// Si ce fichier est exécuté directement
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
  await resetDatabase();
  process.exit(0);
}
