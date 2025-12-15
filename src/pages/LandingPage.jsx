import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import games from '../data/games.json';

const LandingPage = () => {
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0a0a0f', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      position: 'relative', 
      overflow: 'hidden' 
    }}>
      {/* Subtle gradient background */}
      <div style={{ 
        position: 'absolute', 
        inset: 0, 
        background: 'radial-gradient(ellipse at 50% 0%, rgba(99, 102, 241, 0.08) 0%, transparent 50%)',
        zIndex: 0 
      }} />

      <motion.div 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }} 
        style={{ 
          position: 'relative', 
          zIndex: 2, 
          textAlign: 'center', 
          padding: '60px 24px',
          maxWidth: 600
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <motion.img 
            src="/SBOXGAME.png" 
            alt="Source 2 Playground"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            style={{ 
              width: 72, 
              height: 72, 
              borderRadius: 16,
              objectFit: 'cover'
            }}
          />
        </div>

        {/* Tagline */}
        <div style={{ 
          fontSize: '0.8rem', 
          color: '#6366f1', 
          fontWeight: 600, 
          marginBottom: 16, 
          letterSpacing: '0.1em',
          textTransform: 'uppercase'
        }}>
          Instant Play • No Install
        </div>

        {/* Title */}
        <h1 style={{ 
          color: 'white', 
          fontSize: 'clamp(2rem, 5vw, 3.5rem)', 
          lineHeight: 1.1, 
          margin: '0 0 16px', 
          fontWeight: 700,
          letterSpacing: '-0.02em'
        }}>
          SBOX: Games
        </h1>

        {/* Description */}
        <p style={{ 
          color: '#71717a', 
          maxWidth: 420, 
          margin: '0 auto 32px', 
          fontSize: '1.05rem',
          lineHeight: 1.6
        }}>
          Browser games that just work. No downloads, no accounts, no friction.
        </p>

        {/* CTA Button */}
        <Link to="/games">
          <motion.button 
            whileHover={{ scale: 1.02 }} 
            whileTap={{ scale: 0.98 }} 
            style={{ 
              background: '#6366f1', 
              color: 'white', 
              border: 'none', 
              padding: '14px 28px', 
              borderRadius: 10, 
              fontSize: '0.95rem', 
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            Browse Games
            <ArrowRight size={18} />
          </motion.button>
        </Link>

        {/* Game count */}
        <div style={{ 
          marginTop: 24, 
          color: '#52525b', 
          fontSize: '0.85rem' 
        }}>
          {games.length} games available
        </div>
      </motion.div>
    </div>
  );
};

export default LandingPage;
