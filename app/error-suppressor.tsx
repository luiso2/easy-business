'use client';

export default function ErrorSuppressor() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          // Suppress TinyMCE errors from browser extensions
          (function() {
            // Override console.error to filter out TinyMCE errors
            const originalError = console.error;
            console.error = function(...args) {
              // Check if this is the TinyMCE error
              const errorString = args.join(' ');
              if (errorString.includes('mce-autosize-textarea') || 
                  errorString.includes('already been defined')) {
                console.warn('TinyMCE duplicate registration blocked (likely from browser extension)');
                return;
              }
              // Otherwise, call the original console.error
              return originalError.apply(console, args);
            };

            // Add global error handler to catch uncaught errors
            window.addEventListener('error', function(event) {
              if (event.message && 
                  (event.message.includes('mce-autosize-textarea') || 
                   event.message.includes('already been defined'))) {
                console.warn('TinyMCE error caught and suppressed:', event.message);
                event.preventDefault();
                return false;
              }
            });

            // Override customElements.define
            if (window.customElements && window.customElements.define) {
              const originalDefine = window.customElements.define.bind(window.customElements);
              
              window.customElements.define = function(name, constructor, options) {
                try {
                  // Check if already defined
                  if (window.customElements.get(name)) {
                    console.warn('Blocking duplicate registration of:', name);
                    return;
                  }
                  return originalDefine(name, constructor, options);
                } catch (error) {
                  console.warn('Error prevented during custom element registration:', error.message);
                }
              };
            }

            console.log('Error suppressor active - TinyMCE errors will be caught');
          })();
        `,
      }}
    />
  );
}