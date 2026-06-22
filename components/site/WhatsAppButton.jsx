'use client';

import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function WhatsAppButton({ message = "Hello! I'd like to know more about your collection.", phone = '919876543210' }) {
  const pathname = usePathname();
  const hidden = pathname?.startsWith('/admin');
  if (hidden) return null;
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 z-40 bg-[#25D366] hover:bg-[#1ebe5b] text-white rounded-full shadow-lg shadow-green-600/30 h-13 w-13 sm:h-14 sm:w-14 grid place-items-center transition-transform hover:scale-110 bottom-[76px] lg:bottom-5"
      style={{ height: '52px', width: '52px' }}
    >
      <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7" fill="white" />
    </a>
  );
}
