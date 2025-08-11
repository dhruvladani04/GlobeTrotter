export async function generateUnsplashImage(query: string): Promise<string> {
  try {
    // For now, return a placeholder URL - this would be replaced with actual Unsplash API call
    const baseUrl = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4";
    const params = "?w=800&h=600&fit=crop&crop=entropy";
    return `${baseUrl}${params}`;
  } catch (error) {
    console.error('Failed to generate Unsplash image:', error);
    throw new Error('Failed to generate image');
  }
}