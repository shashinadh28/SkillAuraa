"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface PopupAdProps {
  delay?: number; // Time in milliseconds before showing the ad
}

export const PopupAd = ({ delay = 4000 }: PopupAdProps) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Set timeout for showing the ad after specified delay
    const adTimeout = setTimeout(() => {
      setIsOpen(true);
    }, delay);

    // Cleanup function to clear timeout if component unmounts
    return () => {
      clearTimeout(adTimeout);
    };
  }, [delay]);

  const handleClose = (e: React.MouseEvent | React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Popup */}
          <div className="fixed inset-0 flex items-center justify-center z-[60]">
            <motion.div
              className="relative bg-white rounded-lg shadow-xl overflow-hidden w-full mx-4"
              style={{ maxWidth: "500px" }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={handleClose}
                className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md z-[61] hover:bg-gray-100 transition-colors"
                style={{ cursor: 'pointer' }}
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>

              {/* Ad content */}
              <a
                href="https://www.zeptonow.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="block"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src="/images/zepto.png"
                  alt="Advertisement"
                  className="w-full h-full"
                  onError={() => setIsOpen(false)} // Hide ad if image fails to load
                />
              </a>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}; 