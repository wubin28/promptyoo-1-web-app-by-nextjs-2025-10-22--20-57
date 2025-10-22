import { useState } from 'react';
import styled from 'styled-components';
import Head from 'next/head';
import en from '../locales/en';
import zh from '../locales/zh';

const Container = styled.div`
  display: flex;
  min-height: 100vh;
`;

const Sidebar = styled.div`
  width: 280px;
  background-color: ${({ theme }) => theme.colors.cardBackground};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: 1rem;
  display: flex;
  flex-direction: column;
`;

const MainContent = styled.div`
  flex: 1;
  padding: 2rem;
`;

const AppTitle = styled.h1`
  font-size: 1.5rem;
  margin-bottom: 2rem;
`;

const NewOptimizationButton = styled.button`
  width: 100%;
  margin-bottom: 2rem;
`;

const HistoryItem = styled.div`
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;

  &:hover {
    background-color: ${({ theme }) => theme.colors.border};
  }
`;

const AuthButtons = styled.div`
  margin-top: auto;
  display: flex;
  gap: 0.5rem;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 2rem;
`;

const InputGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
`;

const Required = styled.span`
  color: ${({ theme }) => theme.colors.error};
`;

const OptimizeButton = styled.button`
  width: 100%;
  margin-bottom: 2rem;
`;

const ResultContainer = styled.div`
  background-color: ${({ theme }) => theme.colors.cardBackground};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  padding: 1rem;
  position: relative;
`;

const CopyButton = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.8rem;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
`;

export default function Home({ theme, toggleTheme, language, toggleLanguage }) {
  const t = language === 'zh' ? zh : en;
  const [prompt, setPrompt] = useState('');
  const [optimizedPrompt, setOptimizedPrompt] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [history, setHistory] = useState([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState(null);
  const [editingHistoryId, setEditingHistoryId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Check authentication status
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/check', {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setIsAuthenticated(true);
          setCurrentUser(data.user);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      }
    };
    checkAuth();
  }, []);

  const handleOptimize = async () => {
    if (!prompt.trim()) return;
    
    setIsOptimizing(true);
    setOptimizedPrompt('');
    setStreamingText('');

    try {
      // Try intelligent optimization first
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      
      // Simulate streaming effect
      let i = 0;
      const interval = setInterval(() => {
        if (i < data.optimizedPrompt.length) {
          setStreamingText(prev => prev + data.optimizedPrompt[i]);
          i++;
        } else {
          clearInterval(interval);
          setIsOptimizing(false);
          setOptimizedPrompt(data.optimizedPrompt);
          
          // Add to history
          const newHistoryItem = {
            id: Date.now(),
            title: prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt,
            original: prompt,
            optimized: data.optimizedPrompt,
            date: new Date().toISOString()
          };
          setHistory([newHistoryItem, ...history]);
        }
      }, 30);
    } catch (error) {
      // Fallback to basic optimization
      const optimized = `你是专家。${prompt}。请提供主要观点的网页链接，以便核实。如遇不确定信息，请如实告知，不要编造。`;
      setOptimizedPrompt(optimized);
      setIsOptimizing(false);
      
      // Add to history
      const newHistoryItem = {
        id: Date.now(),
        title: prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt,
        original: prompt,
        optimized: optimized,
        date: new Date().toISOString()
      };
      setHistory([newHistoryItem, ...history]);
    }
  };

  const handleNewOptimization = () => {
    setPrompt('');
    setOptimizedPrompt('');
  };

  return (
    <>
      <Head>
        <title>Promptyoo-1</title>
        <meta name="description" content="AI Prompt Optimizer" />
      </Head>
      <Container>
        <Sidebar>
          <AppTitle>{t.appName}</AppTitle>
          <NewOptimizationButton onClick={handleNewOptimization}>
            {t.newOptimization}
          </NewOptimizationButton>
          
          <div>
            <h3>{t.history}</h3>
            {history.length === 0 ? (
              <p>{t.noHistory}</p>
            ) : (
              history.map(item => (
                <HistoryItem 
                  key={item.id}
                  onClick={() => {
                    setSelectedHistoryId(item.id);
                    setPrompt(item.original);
                    setOptimizedPrompt(item.optimized);
                  }}
                  style={{
                    backgroundColor: selectedHistoryId === item.id ? 
                      'rgba(0, 0, 0, 0.1)' : 'transparent'
                  }}
                >
                  {editingHistoryId === item.id ? (
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const updatedHistory = history.map(h => 
                            h.id === item.id ? {...h, title: editingTitle || h.title} : h
                          );
                          setHistory(updatedHistory);
                          setEditingHistoryId(null);
                        }
                      }}
                      autoFocus
                    />
                  ) : (
                    <>
                      <span>{item.title}</span>
                      <div>
                        <button onClick={(e) => {
                          e.stopPropagation();
                          setEditingHistoryId(item.id);
                          setEditingTitle(item.title);
                        }}>{t.edit}</button>
                        <button onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(t.confirmDelete.replace('{{title}}', item.title))) {
                            setHistory(history.filter(h => h.id !== item.id));
                            if (selectedHistoryId === item.id) {
                              setSelectedHistoryId(null);
                              setPrompt('');
                              setOptimizedPrompt('');
                            }
                          }
                        }}>{t.delete}</button>
                      </div>
                    </>
                  )}
                </HistoryItem>
              ))
            )}
          </div>

          <AuthButtons>
              {isAuthenticated ? (
                <div>
                  <span>{currentUser?.username}</span>
                  <button onClick={async () => {
                    await fetch('/api/auth/signout', {
                      method: 'POST',
                      credentials: 'include',
                    });
                    setIsAuthenticated(false);
                    setCurrentUser(null);
                  }}>Sign out</button>
                </div>
              ) : (
                <>
                  <button onClick={() => router.push('/auth/signin')}>
                    {t.signIn}
                  </button>
                  <button onClick={() => router.push('/auth/signup')}>
                    {t.signUp}
                  </button>
                </>
              )}
          </AuthButtons>
        </Sidebar>

        <MainContent>
          <Header>
            <Title>{t.title}</Title>
            <div>
              <button onClick={toggleLanguage}>{t.translate}</button>
              <button onClick={toggleTheme}>{t.theme}</button>
            </div>
          </Header>

          <Subtitle>
            {t.subtitle}
          </Subtitle>

          <InputGroup>
            <Label>
              {t.promptLabel} <Required>{t.required}</Required>
            </Label>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t.placeholder}
            />
          </InputGroup>

          <OptimizeButton 
            onClick={handleOptimize}
            disabled={isOptimizing || !prompt.trim()}
          >
            {isOptimizing ? t.optimizing : t.optimizeButton}
          </OptimizeButton>

          {(optimizedPrompt || streamingText) && (
            <InputGroup>
              <Label>{t.optimizedLabel}</Label>
              <ResultContainer>
                <CopyButton onClick={() => {
                  navigator.clipboard.writeText(streamingText || optimizedPrompt);
                }}>{t.copy}</CopyButton>
                <p>{streamingText || optimizedPrompt}</p>
              </ResultContainer>
            </InputGroup>
          )}
        </MainContent>
      </Container>
    </>
  );
}