import { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { lightTheme, darkTheme } from '../styles/theme';
import GlobalStyle from '../styles/GlobalStyle';

function MyApp({ Component, pageProps }) {
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('en');

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  return (
    <ThemeProvider theme={theme === 'light' ? lightTheme : darkTheme}>
      <GlobalStyle />
      <Component 
        {...pageProps} 
        theme={theme} 
        toggleTheme={toggleTheme}
        language={language}
        toggleLanguage={toggleLanguage}
      />
    </ThemeProvider>
  );
}

export default MyApp;