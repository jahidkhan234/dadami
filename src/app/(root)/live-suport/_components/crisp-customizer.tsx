'use client';

import { useEffect } from 'react';

interface CrispCustomizerProps {
  userEmail?: string;
  userName?: string;
}

/**
 * Crisp Chat Customizer
 *
 * Crisp chat can be customized using their API after the script loads.
 * Available customizations:
 * - Colors (primary, text, background)
 * - Position (bottom-right, bottom-left, etc.)
 * - Widget appearance
 * - Hide/show certain elements
 * - Disable audio messages
 * - Set user data (email, name) for automatic identification
 *
 * Note: The main widget structure is provided by Crisp, but we can customize
 * the appearance and behavior using their JavaScript API.
 */
export default function CrispCustomizer({
  userEmail,
  userName
}: CrispCustomizerProps) {
  useEffect(() => {
    // Function to disable audio messages by hiding the audio button
    const disableAudioMessages = () => {
      if (typeof document !== 'undefined') {
        // Hide audio message button using CSS
        const style = document.createElement('style');
        style.id = 'crisp-disable-audio';
        style.textContent = `
          /* Hide audio message button in Crisp chat */
          [data-crisp-widget] button[aria-label*="audio"],
          [data-crisp-widget] button[aria-label*="voice"],
          [data-crisp-widget] button[aria-label*="record"],
          [data-crisp-widget] .crisp-client .crisp-1k8v0x button[aria-label*="audio"],
          [data-crisp-widget] .crisp-client .crisp-1k8v0x button[aria-label*="voice"],
          [data-crisp-widget] .crisp-client .crisp-1k8v0x button[aria-label*="record"],
          [data-crisp-widget] button[title*="audio"],
          [data-crisp-widget] button[title*="voice"],
          [data-crisp-widget] button[title*="record"],
          /* Hide audio message icon */
          [data-crisp-widget] svg[aria-label*="audio"],
          [data-crisp-widget] svg[aria-label*="voice"],
          [data-crisp-widget] svg[aria-label*="record"],
          /* Hide audio message input/recorder */
          [data-crisp-widget] .crisp-audio-recorder,
          [data-crisp-widget] .crisp-voice-recorder,
          [data-crisp-widget] [class*="audio"],
          [data-crisp-widget] [class*="voice"],
          [data-crisp-widget] [class*="recorder"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
          }
        `;

        // Remove existing style if present
        const existingStyle = document.getElementById('crisp-disable-audio');
        if (existingStyle) {
          existingStyle.remove();
        }

        document.head.appendChild(style);
      }
    };

    // Wait for Crisp to load
    const customizeCrisp = () => {
      if (typeof window !== 'undefined' && window.$crisp) {
        try {
          // Disable audio messages
          disableAudioMessages();

          // Set user data if user is logged in
          if (userEmail) {
            window.$crisp.push(['set', 'user:email', userEmail]);
          }
          if (userName) {
            window.$crisp.push(['set', 'user:nickname', userName]);
          }

          // Open chat window automatically (only on live-chat page)
          // Note: Chat opening is handled by LiveChatClient component
          // This is just for setting user data and customization

          // Customize Crisp chat appearance
          // You can customize colors, position, etc. here

          // Example: Set primary color (if supported by your Crisp plan)
          // window.$crisp.push(['set', 'theme:color', {
          //   primary: '#10b981', // emerald-500
          //   light: '#34d399', // emerald-400
          //   dark: '#059669' // emerald-600
          // }]);

          // Example: Configure chat position (if needed)
          // window.$crisp.push(['set', 'position', 'bottom-right']);

          // Example: Configure chat behavior
          // window.$crisp.push(['set', 'session:segments', ['support', 'live-chat']]);
        } catch (error) {
          console.error('Error customizing Crisp chat:', error);
        }
      }
    };

    // Disable audio messages immediately (before Crisp loads)
    disableAudioMessages();

    // Try to customize immediately
    customizeCrisp();

    // Also try after delays (in case Crisp loads later)
    const timeout1 = setTimeout(() => {
      customizeCrisp();
      disableAudioMessages();
    }, 1000);

    const timeout2 = setTimeout(() => {
      customizeCrisp();
      disableAudioMessages();
    }, 3000);

    // Use MutationObserver to watch for Crisp widget loading
    if (typeof document !== 'undefined') {
      const observer = new MutationObserver(() => {
        disableAudioMessages();
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      return () => {
        clearTimeout(timeout1);
        clearTimeout(timeout2);
        observer.disconnect();
        const style = document.getElementById('crisp-disable-audio');
        if (style) {
          style.remove();
        }
      };
    }

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [userEmail, userName]); // Re-run when user data changes

  return null; // This component doesn't render anything
}
