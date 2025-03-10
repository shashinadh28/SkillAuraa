"use client";

import { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';

export const WhatsAppButton = ({ phoneNumber = '1234567890' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    setIsOpen(false);
    setMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white p-4 rounded-lg shadow-lg mb-4 w-72">
          <form onSubmit={handleSubmit}>
            <textarea
              className="w-full border rounded p-2 mb-2"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
            />
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 bg-gray-200 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-green-500 text-white rounded"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-green-500 hover:bg-green-600 text-white rounded-full p-3 shadow-lg flex items-center justify-center h-14 w-14"
      >
        <FaWhatsapp size={24} />
      </button>
    </div>
  );
};