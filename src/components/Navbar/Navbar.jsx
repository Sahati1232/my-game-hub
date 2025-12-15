import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shuffle } from 'lucide-react';
import gamesData from '../../data/games.json';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav style={{
      background: 'rgba(10, 10, 15, 0.9)',
      backdropFilter: 'blur(12px)',
      position: 'sticky', 
      top: 0, 
      zIndex: 100,
      padding: '12px 0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <img 
            src="/SBOXGAME.png" 
            alt="Source 2 Playground" 
            style={{ 
              width: 32, 
              height: 32, 
              borderRadius: 8,
              objectFit: 'cover'
            }} 
          />
          <span style={{ 
            color: '#ffffff', 
            fontWeight: 600, 
            fontSize: '0.95rem',
            letterSpacing: '-0.01em'
          }}>SBOX: Games</span>
        </Link>

        {/* Center nav links */}
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          <Link 
            to="/games" 
            style={{ 
              color: location.pathname === '/games' ? '#ffffff' : '#71717a', 
              fontWeight: 500, 
              fontSize: '0.9rem',
              textDecoration: 'none',
              transition: 'color 150ms ease'
            }}
          >
            Library
          </Link>
          <Link 
            to="/leaderboard" 
            style={{ 
              color: location.pathname === '/leaderboard' ? '#ffffff' : '#71717a', 
              fontWeight: 500, 
              fontSize: '0.9rem',
              textDecoration: 'none',
              transition: 'color 150ms ease'
            }}
          >
            Leaderboards
          </Link>
        </div>

        {/* Right side */}
        <button 
          onClick={(e) => { 
            e.preventDefault(); 
            const id = gamesData[Math.floor(Math.random()*gamesData.length)].id; 
            window.location.href = `/play/${id}`; 
          }} 
          title="Random Game" 
          style={{ 
            background: 'rgba(99, 102, 241, 0.1)', 
            border: '1px solid rgba(99, 102, 241, 0.2)', 
            padding: '8px 12px', 
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            color: '#a1a1aa',
            fontSize: '0.85rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 150ms ease'
          }} 
          aria-label="Random Game"
        >
          <Shuffle size={16} />
          <span style={{ display: 'none' }}>Random</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;