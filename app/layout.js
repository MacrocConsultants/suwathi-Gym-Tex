import './globals.css';
import { Providers } from './providers';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import WhatsAppButton from '@/components/site/WhatsAppButton';

export const metadata = {
  title: 'Swathi Gudiyattam Textiles – Premium South Indian Sarees & Traditional Wear',
  description: 'Shop authentic Kanchipuram silks, Banarasi sarees, designer wear, bridal collections, and traditional textiles from Gudiyattam, Tamil Nadu. Free shipping over ₹2000.',
  keywords: 'sarees, silk saree, kanchipuram, banarasi, bridal saree, kurtis, gudiyattam, tamil nadu textiles',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <WhatsAppButton />
        </Providers>
      </body>
    </html>
  );
}
