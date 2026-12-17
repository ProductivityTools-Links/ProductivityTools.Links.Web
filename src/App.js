import { useState, useCallback } from 'react';
import './App.css';

import { StyledEngineProvider } from '@mui/material/styles';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom'

import Date from './Components/Date'
import Console from './Components/Console';
import Home from './Components/Home';
import OAuthConsent from './Components/OAuthConsent';

import Login from './Session/login'
import { AuthProvider } from './Session/AuthContext'
import SessionBar from './Session/SessionBar'
import { ThemeProvider, createMuiTheme, makeStyles } from '@material-ui/core/styles';

const theme = createMuiTheme();

const useStyles = makeStyles((theme) => {
  root: {
    // some CSS that accesses the theme
  }
});

export const DEBUG_STORAGE_KEY = 'linksDebugMode';

function readInitialDebug() {
  try {
    return (
      typeof localStorage !== 'undefined' &&
      localStorage.getItem(DEBUG_STORAGE_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

export function AppLayout() {
  const location = useLocation();
  const hideChrome = location.pathname.toLowerCase().startsWith('/oauth/');
  const [debug, setDebugState] = useState(readInitialDebug);

  const setDebug = useCallback((nextValue) => {
    setDebugState((prev) => {
      const resolved =
        typeof nextValue === 'function' ? nextValue(prev) : Boolean(nextValue);
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(DEBUG_STORAGE_KEY, String(resolved));
        }
      } catch {
        // Ignore storage errors
      }
      return resolved;
    });
  }, []);

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <StyledEngineProvider injectFirst>
        {!hideChrome && debug && <SessionBar />}
        <Routes>
          <Route path='/login' element={<Login />} />
          <Route path='/oauth/consent' element={<OAuthConsent />} />
          <Route path='/Console' element={<Console debug={debug} setDebug={setDebug} />} />
          <Route path='/Date' element={<Date />} />
          <Route path='/' element={<Home />} />
          <Route path='/:login' element={<Console debug={debug} setDebug={setDebug} />} />
        </Routes>
      </StyledEngineProvider>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <AuthProvider>
        <Router>
          <AppLayout />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
