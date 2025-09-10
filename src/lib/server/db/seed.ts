import { db } from './index.js';
import { category } from './schema.js';

export async function seedDatabase() {
  console.log('🌱 Seeding database...');

  try {
    // Catégories principales
    const homeCategory = await db.insert(category).values({
      name: 'Homme',
      type: 'homme',
      slug: 'homme'
    }).returning({ id: category.id });

    const femmeCategory = await db.insert(category).values({
      name: 'Femme',
      type: 'femme',
      slug: 'femme'
    }).returning({ id: category.id });

    const accessoireCategory = await db.insert(category).values({
      name: 'Accessoire',
      type: 'accessoire',
      slug: 'accessoire'
    }).returning({ id: category.id });

    const vetementsCategory = await db.insert(category).values({
      name: 'Vêtements',
      type: 'vetements',
      slug: 'vetements'
    }).returning({ id: category.id });

    console.log('✅ Catégories principales créées');

    // Sous-catégories pour Vêtements
    const hautsCategory = await db.insert(category).values({
      name: 'Hauts',
      type: 'vetements',
      parentId: vetementsCategory[0].id,
      slug: 'vetements-hauts'
    }).returning({ id: category.id });

    const basCategory = await db.insert(category).values({
      name: 'Bas',
      type: 'vetements',
      parentId: vetementsCategory[0].id,
      slug: 'vetements-bas'
    }).returning({ id: category.id });

    const chaussuresCategory = await db.insert(category).values({
      name: 'Chaussures',
      type: 'vetements',
      parentId: vetementsCategory[0].id,
      slug: 'vetements-chaussures'
    }).returning({ id: category.id });

    console.log('✅ Sous-catégories Vêtements créées');

    // Sous-catégories pour Hauts
    await db.insert(category).values([
      {
        name: 'Sweat',
        type: 'vetements',
        parentId: hautsCategory[0].id,
        slug: 'vetements-hauts-sweat'
      },
      {
        name: 'T-shirt',
        type: 'vetements',
        parentId: hautsCategory[0].id,
        slug: 'vetements-hauts-tshirt'
      },
      {
        name: 'Polo',
        type: 'vetements',
        parentId: hautsCategory[0].id,
        slug: 'vetements-hauts-polo'
      },
      {
        name: 'Chemise',
        type: 'vetements',
        parentId: hautsCategory[0].id,
        slug: 'vetements-hauts-chemise'
      }
    ]);

    console.log('✅ Sous-catégories Hauts créées');

    // Sous-catégories pour Bas
    await db.insert(category).values([
      {
        name: 'Pantalon',
        type: 'vetements',
        parentId: basCategory[0].id,
        slug: 'vetements-bas-pantalon'
      },
      {
        name: 'Jean',
        type: 'vetements',
        parentId: basCategory[0].id,
        slug: 'vetements-bas-jean'
      },
      {
        name: 'Short',
        type: 'vetements',
        parentId: basCategory[0].id,
        slug: 'vetements-bas-short'
      },
      {
        name: 'Jogging',
        type: 'vetements',
        parentId: basCategory[0].id,
        slug: 'vetements-bas-jogging'
      }
    ]);

    console.log('✅ Sous-catégories Bas créées');

    // Sous-catégories pour Accessoires
    await db.insert(category).values([
      {
        name: 'Casquette',
        type: 'accessoire',
        parentId: accessoireCategory[0].id,
        slug: 'accessoire-casquette'
      },
      {
        name: 'Bonnet',
        type: 'accessoire',
        parentId: accessoireCategory[0].id,
        slug: 'accessoire-bonnet'
      },
      {
        name: 'Sac',
        type: 'accessoire',
        parentId: accessoireCategory[0].id,
        slug: 'accessoire-sac'
      },
      {
        name: 'Bijoux',
        type: 'accessoire',
        parentId: accessoireCategory[0].id,
        slug: 'accessoire-bijoux'
      },
      {
        name: 'Ceinture',
        type: 'accessoire',
        parentId: accessoireCategory[0].id,
        slug: 'accessoire-ceinture'
      }
    ]);

    console.log('✅ Sous-catégories Accessoires créées');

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
    await db.delete(category);
    console.log('✅ Categories cleaned');
    
    await seedDatabase();
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    throw error;
  }
}

// Si ce fichier est exécuté directement
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
  await seedDatabase();
  process.exit(0);
}
