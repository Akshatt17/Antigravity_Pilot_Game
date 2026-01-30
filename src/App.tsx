import { useState, useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import styles from './App.module.css';
import { signIn, logout } from './services/auth';
import type { User } from 'firebase/auth';
import { auth } from './services/firebase';
import { getLeaderboard, type ScoreEntry } from './services/db';

type AppMode = 'MENU' | 'GAME';

function App() {
  const [mode, setMode] = useState<AppMode>('MENU');
  const [user, setUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  const handleStart = () => {
    setMode('GAME');
  };

  const handleLogin = async () => {
    await signIn();
  };

  const handleLogout = async () => {
    await logout();
  };

  const fetchScores = async () => {
    setLoading(true);
    const scores = await getLeaderboard();
    setLeaderboard(scores);
    setLoading(false);
  };

  useEffect(() => {
    if (mode === 'MENU') {
      fetchScores();
    }
  }, [mode]);

  return (
    <div className={styles.container} role="main" aria-label="Game Application">
      <h1 className={styles.title}>Gravity Snake</h1>

      {mode === 'MENU' && (
        <div className={styles.menu}>
          <div className={styles.auth}>
            {user ? (
              <>
                <span>Pilot: {user.displayName}</span>
                <button
                  className={styles.btnSecondary}
                  onClick={handleLogout}
                  aria-label="Logout from your account"
                >Logout</button>
              </>
            ) : (
              <button
                className={styles.btnLogin}
                onClick={handleLogin}
                aria-label="Login with Google account"
              >Login with Google</button>
            )}
          </div>

          <button
            className={styles.btnPrimary}
            onClick={handleStart}
            aria-label="Start Game"
            autoFocus
          >START ENGINE</button>

          <div className={styles.leaderboard} role="region" aria-label="Leaderboard">
            <h2>TOP PILOTS</h2>
            {loading ? <p aria-live="polite">Loading data...</p> : (
              <ul aria-label="High Scores List">
                {leaderboard.length === 0 ? <p>No records found.</p> :
                  leaderboard.map(entry => (
                    <li key={entry.id}>
                      <span className={styles.lbName}>{entry.name}</span>
                      <span className={styles.lbScore}>{entry.score}</span>
                    </li>
                  ))
                }
              </ul>
            )}
          </div>
        </div>
      )}

      {mode === 'GAME' && <GameCanvas user={user} />}

      {mode === 'GAME' && (
        <button
          className={styles.btnBack}
          onClick={() => setMode('MENU')}
          aria-label="Return to Main Menu"
        >ABORT MISSION</button>
      )}
    </div>
  )
}

export default App
