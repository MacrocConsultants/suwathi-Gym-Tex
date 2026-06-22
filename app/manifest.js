export default function manifest() {
  return {
    name: 'Swathi Gudiyattam Textiles',
    short_name: 'Swathi',
    description: 'Premium South Indian sarees, bridal collections and traditional wear from Gudiyattam, Tamil Nadu.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf6f1',
    theme_color: '#7a1f2e',
    orientation: 'portrait-primary',
    categories: ['shopping', 'lifestyle', 'fashion'],
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
