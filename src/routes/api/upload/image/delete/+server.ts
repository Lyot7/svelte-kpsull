import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { unlink } from 'fs/promises';
import { join } from 'path';

export const DELETE: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const { imageUrl } = await request.json();
    
    if (!imageUrl) {
      return json({ error: 'URL de l\'image manquante' }, { status: 400 });
    }
    
    // Extraire le nom du fichier de l'URL
    const fileName = imageUrl.split('/').pop();
    if (!fileName) {
      return json({ error: 'URL d\'image invalide' }, { status: 400 });
    }
    
    // Construire le chemin du fichier
    const filePath = join(process.cwd(), 'static', 'uploads', 'products', fileName);
    
    // Supprimer le fichier
    await unlink(filePath);
    
    return json({ success: true });
    
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'image:', error);
    return json({ error: 'Erreur lors de la suppression de l\'image' }, { status: 500 });
  }
};
