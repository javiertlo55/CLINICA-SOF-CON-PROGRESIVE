// Frontend/src/components/common/ChatbaseWidget.jsx
import { useEffect } from 'react';
//import styles from './ChatbaseWidget.module.css';

const ChatbaseWidget = () => {
  useEffect(() => {
    // Función para inicializar Chatbase
    const initializeChatbase = () => {
      if (!window.chatbase || window.chatbase("getState") !== "initialized") {
        window.chatbase = (...args) => {
          if (!window.chatbase.q) {
            window.chatbase.q = [];
          }
          window.chatbase.q.push(args);
        };
        
        window.chatbase = new Proxy(window.chatbase, {
          get(target, prop) {
            if (prop === "q") {
              return target.q;
            }
            return (...args) => target(prop, ...args);
          }
        });
      }
    };

    // Función para cargar el script
    const loadChatbaseScript = () => {
      // Evitar cargar el script si ya existe
      if (document.getElementById('Lx9tJqPNoT3_3T9EaFx6X')) {
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://www.chatbase.co/embed.min.js';
      script.id = 'Lx9tJqPNoT3_3T9EaFx6X';
      script.setAttribute('chatbotId', 'Lx9tJqPNoT3_3T9EaFx6X');
      script.setAttribute('domain', 'www.chatbase.co');
      script.defer = true;
      
      document.body.appendChild(script);
    };

    // Inicializar
    initializeChatbase();
    
    // Cargar el script cuando la página esté lista
    if (document.readyState === 'complete') {
      loadChatbaseScript();
    } else {
      window.addEventListener('load', loadChatbaseScript);
    }

    // Cleanup: remover el script cuando el componente se desmonte
    return () => {
      const script = document.getElementById('Lx9tJqPNoT3_3T9EaFx6X');
      if (script) {
        script.remove();
      }
    };
  }, []);

  return null; // Este componente no renderiza nada visible
};

export default ChatbaseWidget;