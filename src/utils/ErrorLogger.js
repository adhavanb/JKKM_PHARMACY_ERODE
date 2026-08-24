// src/utils/ErrorLogger.js

// Keeps track of the last few clicks/actions
const clickHistory = [];
const MAX_HISTORY = 10;

// Listen to all click events globally to record user actions
if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    try {
      const target = e.target;
      if (!target) return;

      const tag = target.tagName ? target.tagName.toLowerCase() : '';
      const id = target.id ? `#${target.id}` : '';
      const classes = target.className && typeof target.className === 'string' 
        ? `.${target.className.trim().replace(/\s+/g, '.')}` 
        : '';
      const text = target.innerText ? ` "${target.innerText.substring(0, 30).trim()}"` : '';

      const description = `${tag}${id}${classes}${text}`.trim();
      if (description) {
        clickHistory.push({
          time: new Date().toLocaleTimeString(),
          action: `Clicked: ${description}`,
          url: window.location.pathname
        });
        
        // Keep history bounded
        if (clickHistory.length > MAX_HISTORY) {
          clickHistory.shift();
        }
      }
    } catch (err) {
      // Avoid causing an error loop
    }
  }, true);
}

// Function to log an error manually
export async function logErrorToDB({ type = 'runtime', message, stack = '', url = '' }) {
  try {
    const userActionHistory = clickHistory
      .map(h => `[${h.time} at ${h.url}] ${h.action}`)
      .join('\n');

    const browserInfo = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';

    const payload = {
      type,
      message,
      stack,
      url: url || (typeof window !== 'undefined' ? window.location.href : ''),
      userAction: userActionHistory || 'No preceding clicks recorded',
      browser: browserInfo,
      userAgent: browserInfo
    };

    // Use a direct fetch call to log the error
    await fetch('/api/error_logs.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error('Failed to send error log to server:', err);
  }
}

// Initialize global tracking
export function initErrorLogger() {
  if (typeof window === 'undefined') return;

  // 1. JS Runtime Errors
  window.onerror = function (message, source, lineno, colno, error) {
    const errorMsg = `${message} (at ${source}:${lineno}:${colno})`;
    const stack = error && error.stack ? error.stack : '';
    
    logErrorToDB({
      type: 'javascript',
      message: errorMsg,
      stack: stack,
      url: window.location.href
    });
    
    // Let browser continue regular handling
    return false;
  };

  // 2. Promise rejections (unhandled async / fetch crashes)
  window.addEventListener('unhandledrejection', function (event) {
    const reason = event.reason;
    let message = 'Unhandled promise rejection';
    let stack = '';

    if (reason) {
      if (reason instanceof Error) {
        message = reason.message;
        stack = reason.stack || '';
      } else if (typeof reason === 'string') {
        message = reason;
      } else {
        try {
          message = JSON.stringify(reason);
        } catch(e) {}
      }
    }

    logErrorToDB({
      type: 'promise_rejection',
      message: `Unhandled Rejection: ${message}`,
      stack: stack,
      url: window.location.href
    });
  });

  console.log('Global Error Tracking System Initialized! Any client side error will be stored in database.');
}
