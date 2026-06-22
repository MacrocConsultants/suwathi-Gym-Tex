// Seed catalog for Swathi Gudiyattam Textiles
// In production, this is replaced by Supabase data.

// ============================================
// SIZE TEMPLATES (used in admin + on product page)
// ============================================
export const SIZE_TEMPLATES = {
  free: {
    label: 'Free Size (sarees / dupattas)',
    sizes: ['Free Size'],
    chart: [
      { label: 'Free Size', value: 'One size fits most. Blouse piece included where applicable.' },
    ],
  },
  apparel: {
    label: "Adult Apparel (S \u2013 XXXL)",
    sizes: ['XS','S','M','L','XL','XXL','XXXL'],
    // Standard Indian women's chart (inches)
    chart: [
      { label: 'XS', bust: '32', waist: '26', hip: '34' },
      { label: 'S',  bust: '34', waist: '28', hip: '36' },
      { label: 'M',  bust: '36', waist: '30', hip: '38' },
      { label: 'L',  bust: '38', waist: '32', hip: '40' },
      { label: 'XL', bust: '40', waist: '34', hip: '42' },
      { label: 'XXL',bust: '42', waist: '36', hip: '44' },
      { label: 'XXXL',bust:'44', waist: '38', hip: '46' },
    ],
    headers: ['Size','Bust (in)','Waist (in)','Hip (in)'],
  },
  numeric: {
    label: "Numeric Waist (28 \u2013 44)",
    sizes: ['28','30','32','34','36','38','40','42','44'],
    chart: [
      { label: '28', waist: '28', notes: 'XS' },
      { label: '30', waist: '30', notes: 'S' },
      { label: '32', waist: '32', notes: 'M' },
      { label: '34', waist: '34', notes: 'L' },
      { label: '36', waist: '36', notes: 'XL' },
      { label: '38', waist: '38', notes: 'XXL' },
      { label: '40', waist: '40', notes: 'XXXL' },
      { label: '42', waist: '42', notes: '4XL' },
      { label: '44', waist: '44', notes: '5XL' },
    ],
    headers: ['Size','Waist (in)','Equiv.'],
  },
  kids: {
    label: 'Kids (1 \u2013 14 years)',
    sizes: ['1-2Y','2-4Y','4-6Y','6-8Y','8-10Y','10-12Y','12-14Y'],
    chart: [
      { label: '1-2Y',  chest: '20', height: '32-35' },
      { label: '2-4Y',  chest: '22', height: '36-40' },
      { label: '4-6Y',  chest: '24', height: '41-46' },
      { label: '6-8Y',  chest: '26', height: '47-50' },
      { label: '8-10Y', chest: '28', height: '51-54' },
      { label: '10-12Y',chest: '30', height: '55-58' },
      { label: '12-14Y',chest: '32', height: '59-62' },
    ],
    headers: ['Size','Chest (in)','Height (in)'],
  },
  mens_shirt: {
    label: "Men's Shirts / Kurta (S \u2013 XXXL)",
    sizes: ['S','M','L','XL','XXL','XXXL'],
    chart: [
      { label: 'S',   chest: '38', shoulder: '17.0', length: '28.0' },
      { label: 'M',   chest: '40', shoulder: '17.5', length: '28.5' },
      { label: 'L',   chest: '42', shoulder: '18.0', length: '29.0' },
      { label: 'XL',  chest: '44', shoulder: '18.5', length: '29.5' },
      { label: 'XXL', chest: '46', shoulder: '19.0', length: '30.0' },
      { label: 'XXXL',chest: '48', shoulder: '19.5', length: '30.5' },
    ],
    headers: ['Size','Chest (in)','Shoulder (in)','Length (in)'],
  },
};

// Reverse lookup: pick the right template for a list of sizes
export function detectSizeTemplate(sizes = []) {
  if (!sizes.length || (sizes.length === 1 && sizes[0] === 'Free Size')) return 'free';
  if (sizes.some(s => /\dY/.test(s))) return 'kids';
  if (sizes.some(s => /^\d{2}$/.test(s))) return 'numeric';
  return 'apparel';
}


export const CATEGORIES = [
  { slug: 'silk-sarees', name: 'Silk Sarees', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=srgb&fm=jpg&q=85&w=800' },
  { slug: 'cotton-sarees', name: 'Cotton Sarees', image: 'https://images.pexels.com/photos/34155081/pexels-photo-34155081.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
  { slug: 'designer-sarees', name: 'Designer Sarees', image: 'https://images.unsplash.com/photo-1610030469839-f909584b43f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=800' },
  { slug: 'bridal-collection', name: 'Bridal Collection', image: 'https://images.pexels.com/photos/19764064/pexels-photo-19764064.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
  { slug: 'kurtis', name: 'Kurtis', image: 'https://images.unsplash.com/photo-1610189338175-0782dfdb0c04?crop=entropy&cs=srgb&fm=jpg&q=85&w=800' },
  { slug: 'salwar-suits', name: 'Salwar Suits', image: 'https://images.unsplash.com/photo-1628477116196-48afe0d209e0?crop=entropy&cs=srgb&fm=jpg&q=85&w=800' },
  { slug: 'dress-materials', name: 'Dress Materials', image: 'https://images.pexels.com/photos/10317127/pexels-photo-10317127.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
  { slug: 'mens-traditional', name: "Men's Traditional", image: 'https://images.pexels.com/photos/37415386/pexels-photo-37415386.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
  { slug: 'kids-wear', name: 'Kids Wear', image: 'https://images.pexels.com/photos/19297604/pexels-photo-19297604.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
  { slug: 'festival', name: 'Festival Collection', image: 'https://images.pexels.com/photos/37054322/pexels-photo-37054322.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=800' },
];

const IMG = {
  silk1: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  silk2: 'https://images.unsplash.com/photo-1610030468706-9a6dbad49b0a?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  silk3: 'https://images.unsplash.com/photo-1610030469245-ab65c4583802?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  silk4: 'https://images.unsplash.com/photo-1610189338175-0782dfdb0c04?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  designer1: 'https://images.unsplash.com/photo-1610030469839-f909584b43f1?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  bridal1: 'https://images.pexels.com/photos/19764064/pexels-photo-19764064.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  bridal2: 'https://images.pexels.com/photos/37054322/pexels-photo-37054322.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  bridal3: 'https://images.unsplash.com/photo-1622207691293-5cd80466dab3?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  trad1: 'https://images.pexels.com/photos/34155081/pexels-photo-34155081.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  trad2: 'https://images.pexels.com/photos/28943474/pexels-photo-28943474.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  trad3: 'https://images.unsplash.com/photo-1628477116196-48afe0d209e0?crop=entropy&cs=srgb&fm=jpg&q=85&w=900',
  trad4: 'https://images.pexels.com/photos/34481843/pexels-photo-34481843.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  trad5: 'https://images.pexels.com/photos/19297604/pexels-photo-19297604.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  fabric: 'https://images.pexels.com/photos/10317127/pexels-photo-10317127.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
  embroid: 'https://images.pexels.com/photos/37415386/pexels-photo-37415386.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=900',
};

export const PRODUCTS = [
  {
    id: 'p-001', slug: 'kanchipuram-pure-silk-saree-royal-purple', title: 'Kanchipuram Pure Silk Saree - Royal Purple',
    category: 'silk-sarees', price: 12499, mrp: 18999, rating: 4.8, reviews: 124, stock: 8,
    badges: ['Best Seller'], featured: true, newArrival: false,
    images: [IMG.silk1, IMG.silk2, IMG.silk3, IMG.fabric],
    description: 'Handwoven Kanchipuram pure silk saree with intricate zari work on the border and pallu. A timeless heirloom piece that drapes elegantly for weddings and special occasions.',
    fabric: 'Pure Mulberry Silk with Pure Zari', length: '6.3 meters with blouse piece', care: 'Dry clean only',
    colors: ['Royal Purple', 'Maroon', 'Emerald'], sizes: ['Free Size'],
  },
  {
    id: 'p-002', slug: 'banarasi-soft-silk-bridal-red', title: 'Banarasi Soft Silk Bridal Saree - Crimson Red',
    category: 'bridal-collection', price: 21999, mrp: 29999, rating: 4.9, reviews: 89, stock: 5,
    badges: ['Bridal'], featured: true, newArrival: true,
    images: [IMG.bridal1, IMG.bridal3, IMG.bridal2, IMG.embroid],
    description: 'Luxurious Banarasi soft silk in deep crimson with golden zari motifs. The perfect bridal saree, soft to drape and stunning under lights.',
    fabric: 'Banarasi Soft Silk', length: '6.3 meters with blouse', care: 'Dry clean only',
    colors: ['Crimson Red', 'Maroon', 'Wine'], sizes: ['Free Size'],
  },
  {
    id: 'p-003', slug: 'mysore-silk-saree-peach', title: 'Mysore Crepe Silk Saree - Soft Peach',
    category: 'silk-sarees', price: 6499, mrp: 8999, rating: 4.6, reviews: 56, stock: 14,
    badges: ['New'], featured: true, newArrival: true,
    images: [IMG.silk4, IMG.silk1, IMG.silk2],
    description: 'Lightweight Mysore crepe silk saree with a delicate gold border. Easy to drape, perfect for daily occasions and small gatherings.',
    fabric: '100% Mysore Crepe Silk', length: '5.5 meters with blouse', care: 'Dry clean recommended',
    colors: ['Soft Peach', 'Pista', 'Sky Blue'], sizes: ['Free Size'],
  },
  {
    id: 'p-004', slug: 'designer-organza-saree-pink', title: 'Designer Organza Saree - Blush Pink',
    category: 'designer-sarees', price: 4999, mrp: 7499, rating: 4.5, reviews: 71, stock: 22,
    badges: ['Trending'], featured: true, newArrival: true,
    images: [IMG.designer1, IMG.silk4, IMG.embroid],
    description: 'Sheer organza saree with hand-painted floral motifs and a sequin border. Modern, elegant, and a head-turner at evening events.',
    fabric: 'Pure Organza Silk', length: '5.5 meters with unstitched blouse', care: 'Dry clean only',
    colors: ['Blush Pink', 'Mint', 'Lavender'], sizes: ['Free Size'],
  },
  {
    id: 'p-005', slug: 'handloom-cotton-saree-mustard', title: 'Handloom Cotton Saree - Mustard Yellow',
    category: 'cotton-sarees', price: 1899, mrp: 2999, rating: 4.4, reviews: 203, stock: 35,
    badges: ['Best Seller'], featured: true, newArrival: false,
    images: [IMG.trad1, IMG.trad4, IMG.fabric],
    description: 'Pure handloom cotton saree, breathable and lightweight, with traditional temple border. Made by artisans of Tamil Nadu.',
    fabric: 'Pure Handloom Cotton', length: '5.5 meters with blouse', care: 'Machine wash cold',
    colors: ['Mustard', 'Indigo', 'Maroon', 'Olive'], sizes: ['Free Size'],
  },
  {
    id: 'p-006', slug: 'festive-kurti-anarkali-wine', title: 'Festive Anarkali Kurti - Wine',
    category: 'kurtis', price: 2299, mrp: 3499, rating: 4.6, reviews: 142, stock: 28,
    badges: ['Festival'], featured: false, newArrival: true,
    images: [IMG.trad3, IMG.trad5],
    description: 'Floor-length anarkali kurti in wine with golden embroidery. Pair with churidar or palazzo for a festive look.',
    fabric: 'Georgette with embroidery', length: 'Ankle length', care: 'Hand wash',
    colors: ['Wine', 'Navy', 'Rust'], sizes: ['S','M','L','XL','XXL'],
  },
  {
    id: 'p-007', slug: 'salwar-suit-emerald-3pc', title: 'Salwar Suit Set - Emerald (3-piece)',
    category: 'salwar-suits', price: 3299, mrp: 4999, rating: 4.5, reviews: 87, stock: 19,
    badges: [], featured: false, newArrival: true,
    images: [IMG.trad3, IMG.embroid],
    description: 'Ready-to-wear three-piece salwar suit set in emerald green with elegant thread work and a contrast dupatta.',
    fabric: 'Cotton silk blend', length: 'Knee length kurta', care: 'Hand wash',
    colors: ['Emerald','Mauve','Coral'], sizes: ['S','M','L','XL'],
  },
  {
    id: 'p-008', slug: 'kanchi-pattu-bridal-maroon', title: 'Kanchipuram Pattu Bridal Saree - Maroon Gold',
    category: 'bridal-collection', price: 28999, mrp: 39999, rating: 4.9, reviews: 64, stock: 4,
    badges: ['Bridal','Premium'], featured: true, newArrival: false,
    images: [IMG.bridal2, IMG.bridal1, IMG.embroid, IMG.fabric],
    description: 'Heirloom Kanchipuram pattu saree in maroon with pure gold zari, peacock and floral motifs. The ultimate South Indian bridal saree.',
    fabric: 'Pure Silk with Real Zari', length: '6.3 meters with blouse', care: 'Dry clean only',
    colors: ['Maroon Gold','Mustard Gold'], sizes: ['Free Size'],
  },
  {
    id: 'p-009', slug: 'unstitched-dress-material-teal', title: 'Unstitched Dress Material - Teal Floral',
    category: 'dress-materials', price: 1499, mrp: 2299, rating: 4.3, reviews: 38, stock: 41,
    badges: [], featured: false, newArrival: false,
    images: [IMG.fabric, IMG.embroid],
    description: 'Three-piece unstitched dress material set including kurta fabric, dupatta and bottom. Floral print on soft cotton.',
    fabric: 'Soft cotton with chiffon dupatta', length: '2.5m kurta + 2.25m dupatta + 2m bottom', care: 'Machine wash gentle',
    colors: ['Teal','Pink','Yellow'], sizes: ['Free Size'],
  },
  {
    id: 'p-010', slug: 'mens-silk-dhoti-cream-gold', title: "Men's Silk Dhoti with Angavastram - Cream Gold",
    category: 'mens-traditional', price: 3499, mrp: 4999, rating: 4.7, reviews: 51, stock: 16,
    badges: ['Festival'], featured: true, newArrival: false,
    images: [IMG.embroid, IMG.fabric],
    description: 'Pure silk dhoti with matching angavastram in cream and gold zari border. Perfect for weddings and festivals.',
    fabric: 'Pure silk', length: '4 meter dhoti + 2 meter angavastram', care: 'Dry clean',
    colors: ['Cream Gold','White Gold'], sizes: ['Free Size'],
  },
  {
    id: 'p-011', slug: 'kids-pattu-pavadai-pink', title: 'Kids Pattu Pavadai - Pink Lehenga Choli',
    category: 'kids-wear', price: 1899, mrp: 2799, rating: 4.5, reviews: 29, stock: 24,
    badges: ['Festival'], featured: false, newArrival: true,
    images: [IMG.trad5, IMG.trad4],
    description: 'Traditional pattu pavadai (lehenga choli) for kids in pink with gold border. Comfortable and festival-ready.',
    fabric: 'Soft silk blend', length: 'As per size chart', care: 'Hand wash',
    colors: ['Pink','Yellow','Green'], sizes: ['1-2Y','2-4Y','4-6Y','6-8Y','8-10Y'],
  },
  {
    id: 'p-012', slug: 'festival-saree-golden-tissue', title: 'Tissue Silk Festival Saree - Golden',
    category: 'festival', price: 5499, mrp: 7999, rating: 4.6, reviews: 95, stock: 12,
    badges: ['Festival','Trending'], featured: true, newArrival: true,
    images: [IMG.bridal2, IMG.silk3, IMG.fabric],
    description: 'Tissue silk saree with all-over zari weaving in golden. A modern festive favorite that drapes like a dream.',
    fabric: 'Tissue silk with zari', length: '5.5 meters with blouse', care: 'Dry clean',
    colors: ['Gold','Rose Gold','Silver'], sizes: ['Free Size'],
  },
];

export function getProductBySlug(slug) {
  return PRODUCTS.find(p => p.slug === slug || p.id === slug);
}
export function getProductsByCategory(slug) {
  return PRODUCTS.filter(p => p.category === slug);
}
export function getCategoryBySlug(slug) {
  return CATEGORIES.find(c => c.slug === slug);
}
