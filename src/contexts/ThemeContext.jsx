import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const hexToRgb = (hex) => {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `${r} ${g} ${b}`;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    primaryColor: '#6C3BFF',
    secondaryColor: '#1A73E8',
    accentColor: '#00D4FF',
    bgType: 'gradient',
    bgValue: 'linear-gradient(to top right, #FAF5FF, #FFFFFF, #F3E8FF)',
    floatingImageCapsule: '',
    floatingImageDna: '',
    floatingSizeCapsule: 64,
    floatingSizeDna: 64
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/theme_settings.php')
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success' && res.data) {
          setTheme(res.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load theme settings', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    // Inject CSS variables into the document root as RGB triplets
    const root = document.documentElement;
    // Inject both raw hex (for backward compatibility / cached css) and RGB (for tailwind opacity)
    root.style.setProperty('--color-primary-hex', theme.primaryColor);
    root.style.setProperty('--color-secondary-hex', theme.secondaryColor);
    root.style.setProperty('--color-accent-hex', theme.accentColor);
    
    root.style.setProperty('--color-primary', hexToRgb(theme.primaryColor));
    root.style.setProperty('--color-secondary', hexToRgb(theme.secondaryColor));
    root.style.setProperty('--color-accent', hexToRgb(theme.accentColor));
    // Hardcode dark and light to fallbacks just in case
    root.style.setProperty('--color-dark', '16 24 40');
    root.style.setProperty('--color-light', '248 250 252');

    if (theme.bgType === 'solid') {
      document.body.classList.add('bg-white');
      document.body.style.backgroundImage = 'none';
      document.body.style.backgroundColor = theme.bgValue;
      document.documentElement.style.background = '';
    } else if (theme.bgType === 'gradient') {
      document.body.classList.add('bg-white');
      document.body.style.backgroundColor = '';
      document.body.style.backgroundImage = theme.bgValue;
      document.documentElement.style.background = '';
    } else if (theme.bgType === 'image') {
      document.body.classList.add('bg-white');
      document.body.style.backgroundImage = `url('${theme.bgValue}')`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundAttachment = 'fixed';
      document.documentElement.style.background = '';
    } else if (theme.bgType === 'video') {
      // Remove bg-white class so the video can show through
      document.body.classList.remove('bg-white');
      document.body.style.background = 'transparent';
      document.body.style.backgroundColor = 'transparent';
      document.body.style.backgroundImage = 'none';
      // Also make html element transparent
      document.documentElement.style.background = 'transparent';
      document.documentElement.style.backgroundColor = 'transparent';
    } else if (theme.bgType === 'svg') {
      document.body.classList.add('bg-white');
      document.body.style.backgroundImage = `url('${theme.bgValue}')`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundRepeat = 'no-repeat';
      document.body.style.backgroundAttachment = 'fixed';
      document.documentElement.style.background = '';
    }
  }, [theme]);

  if (loading) {
    // Optionally return a tiny loader or null to prevent unstyled flash
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
