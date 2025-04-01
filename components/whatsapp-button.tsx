"use client";

import { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from "framer-motion";

const StyledWrapper = styled.div`
  .colorful-form {
    max-width: 500px; /* Increased width from 600px */
    width: 100%;
    margin: 0 auto;
    padding: 30px; /* Increased padding */
    background-color: rgba(255, 255, 255, 0.95); /* Added slight transparency */
    border-radius: 16px; /* Increased border radius */
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1); /* Added more prominent shadow */
  }
  .form-group {
    margin-bottom: 25px; /* Increased spacing */
  }
  .form-label {
    display: block;
    font-weight: bold;
    margin-bottom: 8px; /* Increased spacing */
    color: #333;
    font-size: 1.1rem; /* Larger font */
  }
  .form-input {
    width: 100%;
    padding: 12px 15px; /* Increased padding */
    border: 1px solid #e0e0e0; /* Added subtle border */
    background-color: #fff;
    color: #333;
    border-radius: 8px; /* Increased border radius */
    font-size: 1rem; /* Larger font */
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .form-input:focus {
    outline: none;
    border-color: #128C7E;
    box-shadow: 0 0 0 2px rgba(18, 140, 126, 0.2);
  }
  textarea.form-input {
    height: 150px; /* Increased height */
    resize: vertical;
  }
  .form-button {
    display: block;
    width: 100%;
    padding: 14px; /* Increased padding */
    background-color: #128C7E;
    color: #fff;
    border: none;
    border-radius: 8px; /* Increased border radius */
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 1.1rem; /* Larger font */
    font-weight: 600;
  }
  .form-button:hover {
    background-color: #0d6d60;
    transform: translateY(-2px);
  }
  .form-button.cancel {
    background-color: #f44336;
    margin-top: 15px;
  }
  .form-button.cancel:hover {
    background-color: #d32f2f;
  }
`;

export const WhatsAppButton = ({ phoneNumber = '919000428361' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const fullMessage = `Name: ${name}\nEmail: ${email}\nMessage: ${message}`;
    const encodedMessage = encodeURIComponent(fullMessage);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');  // Opens WhatsApp Web or App
    setIsOpen(false);
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleCancel = () => {
    setIsOpen(false);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* Only show overlay and form when open */}
      {isOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop overlay */}
          <motion.div 
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCancel}
          ></motion.div>
          
          {/* Form container */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
              className="relative max-w-4xl w-full mx-4"
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50, transition: { duration: 0.3 } }}
              transition={{ type: "spring", damping: 25 }}
            >
              <StyledWrapper>
                <form className="colorful-form" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
                  <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Contact Us </h2>
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="name">Name:</label>
                    <input 
                      required 
                      placeholder="Enter your name" 
                      className="form-input" 
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">Email:</label>
                    <input 
                      required 
                      placeholder="Enter your email" 
                      className="form-input" 
                      name="email" 
                      id="email" 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="message">Message:</label>
                    <textarea 
                      required 
                      placeholder="Enter your message" 
                      className="form-input" 
                      name="message" 
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  
                  <button className="form-button" type="submit">
                    Send 
                  </button>
                  
                  <button 
                    className="form-button cancel" 
                    type="button" 
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </form>
              </StyledWrapper>
            </motion.div>
          </div>
        </div>
      )}

      {/* WhatsApp Button - Fixed at bottom-right with hover effect */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex items-center justify-start w-12 h-12 rounded-full cursor-pointer 
            relative overflow-hidden transition-all duration-300 shadow-lg 
            ${isOpen ? 'bg-red-500' : 'bg-green-500 hover:w-36 hover:rounded-full'} 
            group
          `}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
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
        </motion.button>
      </div>
    </>
  );
};