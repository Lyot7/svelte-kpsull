/**
 * Utilitaires pour la gestion des images
 */

/**
 * Valide et normalise une URL d'image
 * @param imageUrl - URL de l'image à valider
 * @returns URL normalisée ou URL de fallback
 */
export function getValidImageUrl(imageUrl: string | null | undefined): string {
  if (!imageUrl) return '/placeholder-product.svg';
  
  // Si c'est déjà une URL complète (http/https), la retourner telle quelle
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // Si c'est une URL relative, s'assurer qu'elle commence par /
  if (imageUrl.startsWith('/')) {
    return imageUrl;
  }
  
  // Si c'est une URL relative sans /, l'ajouter
  return `/${imageUrl}`;
}

/**
 * Vérifie si une URL d'image est valide
 * @param imageUrl - URL à vérifier
 * @returns true si l'URL semble valide
 */
export function isValidImageUrl(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return false;
  
  // Vérifier les formats d'image courants
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
  const hasValidExtension = imageExtensions.some(ext => 
    imageUrl.toLowerCase().includes(ext)
  );
  
  // Vérifier que c'est une URL valide (relative ou absolue)
  const isRelativeUrl = imageUrl.startsWith('/');
  const isAbsoluteUrl = imageUrl.startsWith('http://') || imageUrl.startsWith('https://');
  
  return (isRelativeUrl || isAbsoluteUrl) && hasValidExtension;
}

/**
 * Génère une URL de fallback pour les images
 * @param type - Type de fallback ('product', 'avatar', 'category')
 * @returns URL de l'image de fallback
 */
export function getFallbackImageUrl(type: 'product' | 'avatar' | 'category' = 'product'): string {
  switch (type) {
    case 'product':
      return '/placeholder-product.svg';
    case 'avatar':
      return '/placeholder-avatar.svg';
    case 'category':
      return '/placeholder-category.svg';
    default:
      return '/placeholder-product.svg';
  }
}

/**
 * Extrait le nom de fichier d'une URL d'image
 * @param imageUrl - URL de l'image
 * @returns Nom du fichier ou null
 */
export function getImageFileName(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  
  try {
    const url = new URL(imageUrl, window.location.origin);
    const pathname = url.pathname;
    const fileName = pathname.split('/').pop();
    return fileName || null;
  } catch {
    // Si ce n'est pas une URL valide, essayer d'extraire le nom de fichier manuellement
    const parts = imageUrl.split('/');
    return parts[parts.length - 1] || null;
  }
}

/**
 * Vérifie si une image est un placeholder
 * @param imageUrl - URL de l'image
 * @returns true si c'est un placeholder
 */
export function isPlaceholderImage(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return true;
  return imageUrl.includes('placeholder') || imageUrl.includes('default');
}
