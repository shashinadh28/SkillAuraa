"use client";

import { useState } from 'react';

export const WhatsAppButton = ({ phoneNumber = '919000428361' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');  // Opens WhatsApp Web or App
    setIsOpen(false);
    setMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <div className={`
        transform 
        transition-all 
        duration-300 
        ease-in-out 
        ${isOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95 pointer-events-none'}
        bg-white p-4 rounded-xl shadow-2xl mb-4 w-72
      `}>
        <form onSubmit={handleSubmit} className="transition-opacity duration-500 ease-in-out">
          <textarea
            className="w-full border rounded-lg p-2 mb-3 transition-all duration-300"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
          />
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400 transition-colors duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-300"
            >
              Send
            </button>
          </div>
        </form>
      </div>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center justify-start w-12 h-12 rounded-full cursor-pointer 
          relative overflow-hidden transition-all duration-300 shadow-lg 
          ${isOpen ? 'bg-red-500' : 'bg-green-500 hover:w-36 hover:rounded-full'} 
          group
        `}
        style={{
          transformOrigin: 'right bottom'
        }}
      >
        <div className={`
          flex items-center justify-center w-full transition-all duration-300 
          ${isOpen ? '' : 'group-hover:w-1/3 group-hover:pl-2'}
        `}>
          {isOpen ? (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="white">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" viewBox="0 0 16 16" fill="white">
              <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z" />
            </svg>
          )}
        </div>
        <span className={`
          absolute right-0 text-white text-sm font-semibold transition-all duration-300
          ${isOpen ? 'opacity-0 w-0' : 'group-hover:w-2/3 group-hover:opacity-100 group-hover:pr-3 opacity-0 w-0'}
        `}>
          WhatsApp
        </span>
      </button>
    </div>
  );
};