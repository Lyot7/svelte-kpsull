import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';

export const POST: RequestHandler = async ({ request, locals }) => {
  const session = locals.session;
  
  if (!session || !locals.user) {
    return json({ error: 'Non autorisé' }, { status: 401 });
  }
  
  if (locals.user.role !== 'creator') {
    return json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    
    if (!file) {
      return json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }
    
    // Vérifier le type de fichier - accepter plusieurs formats d'images
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'image/bmp'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return json({ 
        error: 'Format d\'image non supporté. Formats acceptés: JPEG, PNG, GIF, WEBP, SVG, BMP' 
      }, { status: 400 });
    }
    
    // Vérifier la taille (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return json({ error: 'Le fichier est trop volumineux (max 10MB)' }, { status: 400 });
    }
    
    // Créer le dossier d'upload s'il n'existe pas
    const uploadDir = join(process.cwd(), 'static', 'uploads', 'products');
    await mkdir(uploadDir, { recursive: true });
    
    // Générer un nom de fichier unique avec validation de l'extension
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
    
    if (!allowedExtensions.includes(fileExtension)) {
      return json({ 
        error: 'Extension de fichier non supportée. Extensions acceptées: jpg, jpeg, png, gif, webp, svg, bmp' 
      }, { status: 400 });
    }
    
    const fileName = `${randomUUID()}.${fileExtension}`;
    const filePath = join(uploadDir, fileName);
    
    // Convertir le fichier en buffer et l'écrire
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await writeFile(filePath, buffer);
    
    // Retourner l'URL publique de l'image
    const imageUrl = `/uploads/products/${fileName}`;
    
    return json({ 
      success: true, 
      imageUrl,
      fileName 
    });
    
  } catch (error) {
    console.error('Erreur lors de l\'upload de l\'image:', error);
    return json({ error: 'Erreur lors de l\'upload de l\'image' }, { status: 500 });
  }
};
