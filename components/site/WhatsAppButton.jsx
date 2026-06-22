'use client';

import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ message = "Hello! I'd like to know more about your collection.", phone = '919876543210' }) {
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 bg-[#25D366] hover:bg-[#1ebe5b] text-white rounded-full shadow-lg shadow-green-600/30 h-14 w-14 grid place-items-center transition-transform hover:scale-110">
      <MessageCircle className="h-7 w-7" fill="white" />
    </a>
  );
}
