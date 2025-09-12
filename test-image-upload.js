#!/usr/bin/env node

/**
 * Script de test pour l'upload d'images
 * Teste l'endpoint /api/upload/image
 */

import fetch from 'node-fetch';
import { createReadStream } from 'fs';
import FormData from 'form-data';

const BASE_URL = 'http://localhost:5173';

async function testImageUpload() {
  console.log('🧪 Test de l\'upload d\'images...\n');
  
  try {
    // Créer un fichier de test simple (SVG)
    const testImageContent = `<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#ea580c"/>
      <text x="50" y="50" text-anchor="middle" fill="white" font-family="Arial">TEST</text>
    </svg>`;
    
    // Créer un FormData
    const formData = new FormData();
    formData.append('image', Buffer.from(testImageContent), {
      filename: 'test-image.svg',
      contentType: 'image/svg+xml'
    });
    
    console.log('📤 Upload de l\'image de test...');
    
    const response = await fetch(`${BASE_URL}/api/upload/image`, {
      method: 'POST',
      body: formData,
      headers: {
        // Note: Ne pas définir Content-Type, laissez FormData le gérer
        'Cookie': 'session=test-session' // Simuler une session
      }
    });
    
    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Upload réussi !');
      console.log('📁 URL de l\'image:', result.imageUrl);
      console.log('📄 Nom du fichier:', result.fileName);
      
      // Vérifier que l'image est accessible
      console.log('\n🔍 Vérification de l\'accessibilité de l\'image...');
      const imageResponse = await fetch(`${BASE_URL}${result.imageUrl}`);
      
      if (imageResponse.ok) {
        console.log('✅ Image accessible via URL publique');
      } else {
        console.log('❌ Image non accessible:', imageResponse.status);
      }
      
    } else {
      console.log('❌ Échec de l\'upload:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

// Lancer le test
testImageUpload();
