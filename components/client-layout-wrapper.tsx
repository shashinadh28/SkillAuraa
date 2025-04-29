'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import PendingApprovalModal from '@/components/ui/pending-approval-modal';
import Script from 'next/script';

// Add TypeScript declaration for window.chatbase
declare global {
  interface Window {
    chatbase: any;
  }
}

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [showPendingModal, setShowPendingModal] = useState(false);

  useEffect(() => {
    if (user?.status === 'pending') {
      setShowPendingModal(true);
    }
  }, [user]);

  useEffect(() => {
    // Wait a bit to make sure chatbase is initialized
    setTimeout(() => {
      if (window.chatbase) {
        window.chatbase("clear");
      }
    }, 1000);

    // Adjust chatbot position
    const addCustomStyles = () => {
      const styleEl = document.createElement('style');
      styleEl.innerHTML = `
        .chatbase-bubble-container {
          bottom: calc(5vh + 80px) !important;
        }
        @media (max-width: 768px) {
          .chatbase-bubble-container {
            bottom: calc(5vh + 60px) !important;
          }
        }
      `;
      document.head.appendChild(styleEl);
    };
    
    // Execute after a delay to ensure chatbase elements are loaded
    setTimeout(addCustomStyles, 1500);
  }, []);

  return (
    <>
      <Script id="chatbase-bubble" strategy="afterInteractive">
        {`
          (function(){
            if(!window.chatbase || window.chatbase("getState") !== "initialized"){
              window.chatbase = (...args) => {
                if(!window.chatbase.q){ window.chatbase.q = [] }
                window.chatbase.q.push(args)
              };
              window.chatbase = new Proxy(window.chatbase, {
                get(target, prop){
                  if(prop === "q"){ return target.q }
                  return (...args) => target(prop, ...args)
                }
              })
            }
            const onLoad = function(){
              const script = document.createElement("script");
              script.src = "https://www.chatbase.co/embed.min.js";
              script.id = "13NlZ97eh3H-3wvNxyXLR";
              script.domain = "www.chatbase.co";
              document.body.appendChild(script);
            };
            if(document.readyState === "complete"){ onLoad() }
            else { window.addEventListener("load", onLoad) }
          })();
        `}
      </Script>
      {children}
      {/* Show Pending Approval Modal if status is pending */}
      {showPendingModal && user?.status === 'pending' && (
        <PendingApprovalModal onClose={() => setShowPendingModal(false)} />
      )}
    </>
  );
}
