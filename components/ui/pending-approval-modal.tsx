import React from 'react';
import { motion } from 'framer-motion';

// Define props type
interface PendingApprovalModalProps {
  onClose: () => void;
}

const PendingApprovalModal: React.FC<PendingApprovalModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white rounded-lg shadow-lg p-6 w-96 text-center"
      >
        <div className="mb-4">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="inline-block"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="48" 
              height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="text-purple-600"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 15c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1zm1-8c0 .55-.45 1-1 1s-1-.45-1-1 .45-1 1-1 1 .45 1 1z"/>
            </svg>
          </motion.div>
        </div>
        
        <h2 className="text-xl font-semibold mb-2">
          Pending Approval
        </h2>
        
        <p className="text-gray-600 mb-4">
          Your account is pending approval by admin.
        </p>
        
        <motion.div 
          className="w-full h-1 bg-purple-100 rounded-full overflow-hidden mb-4"
          initial={{ scaleX: 0 }}
          animate={{ 
            scaleX: [0, 1, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.3, 0.7, 1]
          }}
        >
          <div className="h-full bg-purple-600 transform origin-left"></div>
        </motion.div>
        
        <button 
          onClick={onClose}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
        >
          OK
        </button>
      </motion.div>
    </div>
  );
};

export default PendingApprovalModal;