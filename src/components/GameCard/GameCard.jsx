import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import useLocalStorage from '../../hooks/useLocalStorage';
import { prefetchGame } from '../../games/GameRegistry';
import { getBadgesForGame } from '../../utils/badges';

const GameCard = ({ game }) => {
  // Map category to specific soft colors
  const getCategoryColor = (cat) => {
    switch(cat) {
      case 'Action': return '#ef4444'; // red
      case 'Puzzle': return '#08bad1'; // cyan
      case 'Arcade': return '#22c55e'; // green
      case 'Strategy': return '#f59e42'; // orange
      case 'Card': return '#6366f1'; // indigo
      case 'Board': return '#fbbf24'; // yellow
      case 'Word': return '#eab308'; // gold
      default: return '#08bad1';
    }
  };

  const accentColor = getCategoryColor(game.category);

  // Helpers: derive a primary color from the thumbnail URL (placehold.co style)
  const extractHexFromThumbnail = (url) => {
    if (!url || typeof url !== 'string') return null;
    // Common patterns: /300x200/FFAA33/ or .../FFAA33.png or ?bg=FFAA33
    const m = url.match(/\/(?:\d+x\d+\/)?([0-9A-Fa-f]{6})\//);
    if (m && m[1]) return `#${m[1]}`;
    const m2 = url.match(/([0-9A-Fa-f]{6})(?:\.|$)/);
    if (m2 && m2[1]) return `#${m2[1]}`;
    const q = url.match(/[?&](?:bg|color)=([0-9A-Fa-f]{6})/);
    if (q && q[1]) return `#${q[1]}`;
    return null;
  };

  const hexToRgb = (hex) => {
    if (!hex) return null;
    const h = hex.replace('#','');
    const bigint = parseInt(h, 16);
    return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
  };

  const luminance = (r,g,b) => {
    const a = [r,g,b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };

  const thumbHex = extractHexFromThumbnail(game.thumbnail || '');
  const thumbRgb = hexToRgb(thumbHex);
  const isThumbLight = thumbRgb ? (luminance(thumbRgb.r, thumbRgb.g, thumbRgb.b) > 0.6) : false;
  const imageOverlay = isThumbLight ? 'linear-gradient(180deg, rgba(0,0,0,0.28), rgba(0,0,0,0.28))' : 'linear-gradient(180deg, rgba(0,0,0,0.48), rgba(0,0,0,0.48))';
  const titleColor = isThumbLight ? '#071226' : '#ffffff';
  const accentRgb = hexToRgb(accentColor.replace('#','')) || null;
  const accentGlow = accentRgb ? `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.30)` : 'rgba(6, 182, 212, 0.20)';
  // Detect system reduced-motion preference (production-ready)
  const prefersReduced = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const decoSpring = { type: 'spring', stiffness: 150, damping: 19, mass: 0.9 };

  const renderDecoration = (id, isHovered) => {
    const colors = (key) => {
      switch(key) {
        case 'snake': return { primary: '#16a34a', secondary: '#059669' };
        case 'blackjack': return { primary: '#fef3c7', secondary: '#f59e0b' };
        case 'rock-paper-scissors': return { primary: '#94a3b8', secondary: '#7c3aed' };
        case 'math-quiz': return { primary: '#f59e0b', secondary: '#fde68a' };
        case 'box-dodger': return { primary: '#60a5fa', secondary: '#34d399' };
        case 'clicker-hero': return { primary: '#0ea5e9', secondary: '#60a5fa' };
        case 'memory-card': return { primary: '#08b7c1', secondary: '#f97316' };
        case 'tic-tac-toe': return { primary: '#fbbf24', secondary: '#c7d4df' };
        case 'hangman': return { primary: '#c7d4df', secondary: '#94a3b8' };
        case 'minesweeper': return { primary: '#ef4444', secondary: '#94a3b8' };
        case 'war-card-game': return { primary: '#ffffff', secondary: '#eab308' };
        default: return { primary: accentColor, secondary: '#ffffff' };
      }
    };

    const pal = colors(id);

    switch(id) {
      case 'snake':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id={`gc-sgrad-${game.id}`} x1="0%" x2="100%">
                <stop offset="0%" stopColor={pal.primary} />
                <stop offset="50%" stopColor={pal.secondary} />
                <stop offset="100%" stopColor={pal.primary} />
              </linearGradient>
            </defs>
            {/* Snake body - always slithering with strokeDashoffset */}
            <motion.path
              d="M18 120 C60 60, 120 60, 162 120 C204 180, 246 180, 282 120"
              fill="none"
              stroke={`url(#gc-sgrad-${game.id})`}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="16 10"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: isHovered ? -140 : [-26, -52, -26] }}
              transition={isHovered 
                ? { duration: 0.8, ease: 'linear', repeat: Infinity, repeatType: 'loop' } 
                : { duration: 4, ease: 'easeInOut', repeat: Infinity, repeatType: 'loop' }
              }
            />
            {/* Snake head - subtle idle bobbing */}
            <motion.g
              animate={isHovered 
                ? { rotate: [-12, -8, -12], y: [0, -2, 0] }
                : { rotate: [-12, -15, -12], y: [0, 1, 0] }
              }
              transition={{ 
                duration: isHovered ? 0.6 : 3, 
                ease: 'easeInOut', 
                repeat: Infinity, 
                repeatType: 'mirror' 
              }}
              style={{ originX: '30px', originY: '18px' }}
            >
              <ellipse cx="30" cy="18" rx="8" ry="6" fill={pal.primary} />
              <circle cx="34" cy="16" r="1.2" fill="#071226" />
              {/* Tongue - flicking animation */}
              <motion.path
                d="M38 18 L44 16 M44 16 L46 14 M44 16 L46 18"
                stroke="#ef4444"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
                animate={isHovered 
                  ? { opacity: [0, 1, 1, 0], scaleX: [0.5, 1, 1, 0.5] }
                  : { opacity: [0, 1, 0], scaleX: [0.3, 1, 0.3] }
                }
                transition={{ 
                  duration: isHovered ? 0.4 : 2, 
                  repeat: Infinity, 
                  repeatDelay: isHovered ? 0.2 : 1.5,
                  ease: 'easeInOut' 
                }}
              />
            </motion.g>
            {/* Apple - gentle floating pulse */}
            <motion.g transform="translate(220,110)">
              <motion.circle
                cx={28}
                cy={-40}
                r={8}
                fill="#ef4444"
                animate={isHovered 
                  ? { cx: [28, 20, 14, 20, 28], scale: [1, 1.1, 1] } 
                  : { cy: [-40, -43, -40], scale: [1, 1.05, 1] }
                }
                transition={isHovered 
                  ? { duration: 1.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } 
                  : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }
                }
              />
              {/* Apple shine */}
              <motion.circle
                cx={25}
                cy={-44}
                r={2}
                fill="rgba(255,255,255,0.4)"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.g>
          </motion.svg>
        );
      case 'blackjack':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            {/* First card - idle subtle wobble */}
            <motion.g
              transform="translate(20,60)"
              style={{ originX: '30px', originY: '45px' }}
              animate={isHovered 
                ? { rotate: [0, 5, 0] } 
                : { rotate: [-2, 2, -2], y: [0, -2, 0] }
              }
              transition={isHovered 
                ? { duration: 0.8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <rect x="0" y="0" width="60" height="90" rx="6" fill={pal.primary} opacity="0.95" />
              <text x="30" y="45" fontSize="12" fill="#000" textAnchor="middle">K♠</text>
            </motion.g>
            {/* Second card - appears on hover, idle float */}
            <motion.g
              transform="translate(100,60)"
              animate={isHovered 
                ? { opacity: [0, 1, 1], y: [10, 0, 0] } 
                : { opacity: 0.3, y: [0, -3, 0], rotate: [1, -1, 1] }
              }
              transition={isHovered 
                ? { duration: 0.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
                : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <rect x="0" y="0" width="60" height="90" rx="6" fill={pal.secondary} opacity="0.95" />
              <text x="30" y="45" fontSize="12" fill="#000" textAnchor="middle">K♥</text>
            </motion.g>
            <text x="90" y="160" fontSize="16" fill="#fff" textAnchor="middle">20</text>
          </motion.svg>
        );
      case 'rock-paper-scissors':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            {/* Rock - idle gentle pulse */}
            <motion.path d="M60 90 Q70 70 80 90 M80 90 Q70 110 60 90" stroke={pal.primary} strokeWidth="4" fill="none"
              animate={isHovered 
                ? { scale: [1, 1.15, 1], rotate: [0, 5, 0] } 
                : { scale: [1, 1.05, 1], y: [0, -2, 0] }
              }
              transition={{ duration: isHovered ? 1.2 : 3, repeat: Infinity, ease: 'easeInOut' }} 
            />
            {/* Scissors - idle subtle motion */}
            <motion.path d="M200 90 L220 70 L240 90 L220 110 Z" stroke={pal.secondary} strokeWidth="4" fill="none"
              animate={isHovered 
                ? { scale: [1, 1.15, 1], rotate: [0, -5, 0] } 
                : { scale: [1, 1.03, 1], rotate: [0, 3, 0] }
              }
              transition={{ duration: isHovered ? 1.2 : 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} 
            />
          </motion.svg>
        );
      case 'box-dodger':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            {/* Tetris blocks - always falling slowly in idle, faster on hover */}
            <motion.rect x="50" y="0" width="20" height="20" rx="3" fill={pal.primary}
              animate={{ y: [0, 160, 0] }}
              transition={{ duration: isHovered ? 2 : 8, repeat: Infinity, ease: 'linear' }} 
            />
            <motion.rect x="100" y="0" width="20" height="20" rx="3" fill={pal.secondary}
              animate={{ y: [40, 160, 0, 40] }}
              transition={{ duration: isHovered ? 1.8 : 7, repeat: Infinity, ease: 'linear' }} 
            />
            <motion.rect x="150" y="0" width="20" height="20" rx="3" fill="#f59e0b"
              animate={{ y: [80, 160, 0, 80] }}
              transition={{ duration: isHovered ? 1.5 : 6, repeat: Infinity, ease: 'linear' }} 
            />
          </motion.svg>
        );
      case 'clicker-hero':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            <motion.g transform="translate(16,12)">
              {/* Click button - idle pulsing, faster on hover */}
              <motion.circle cx="40" cy="40" r={26} fill={pal.primary} opacity={0.95}
                animate={isHovered 
                  ? { r: [26, 30, 26], scale: [1, 1.08, 1] } 
                  : { r: [26, 27, 26], scale: [1, 1.02, 1] }
                }
                transition={{ duration: isHovered ? 0.6 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* +1 text - bouncing */}
              <motion.text x="40" y="46" fontSize="20" fontWeight="800" fill="#fff" textAnchor="middle"
                animate={isHovered 
                  ? { y: [46, 40, 46], scale: [1, 1.2, 1] } 
                  : { y: [46, 44, 46] }
                }
                transition={{ duration: isHovered ? 0.5 : 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                +1
              </motion.text>
              <g transform="translate(100,20)" opacity="0.85">
                <rect x="0" y="0" width="18" height="18" rx="4" fill={pal.secondary} />
                <rect x="10" y="10" width="18" height="18" rx="4" fill="#34d399" />
              </g>
            </motion.g>
            {/* Sparkle effect */}
            <motion.path d="M100 100 L110 90 L120 100" stroke="#fff" strokeWidth="4" fill="none"
              animate={isHovered 
                ? { y: [0, -15], opacity: [1, 0], scale: [1, 1.3] } 
                : { y: [0, -5, 0], opacity: [0.5, 0.8, 0.5] }
              }
              transition={{ duration: isHovered ? 0.4 : 3, repeat: Infinity, ease: 'easeOut' }} 
            />
          </motion.svg>
        );
      case 'memory-card':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            <motion.g transform="translate(16,12)">
              {/* Cards - idle floating */}
              <motion.rect x="0" width="44" height="62" rx="6" fill={pal.primary} 
                animate={isHovered 
                  ? { y: [-6, 0, -6] }
                  : { y: [0, -3, 0], rotate: [-2, 2, -2] }
                }
                transition={{ duration: isHovered ? 1.5 : 4, repeat: Infinity, ease: 'easeInOut' }} 
              />
              <motion.rect x="34" width="44" height="62" rx="6" fill={pal.secondary} 
                animate={isHovered 
                  ? { y: [2, 6, 2] }
                  : { y: [3, 0, 3], rotate: [1, -1, 1] }
                }
                transition={{ duration: isHovered ? 1.7 : 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }} 
              />
              <motion.rect x="68" width="44" height="62" rx="6" fill="#60a5fa" 
                animate={isHovered 
                  ? { y: [10, 12, 10] }
                  : { y: [6, 3, 6], rotate: [-1, 2, -1] }
                }
                transition={{ duration: isHovered ? 1.3 : 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }} 
              />
            </motion.g>
          </motion.svg>
        );
      case 'tic-tac-toe':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            {/* X and O symbols - idle subtle pulse, brighter on hover */}
            <motion.g fill={pal.primary}
              animate={isHovered 
                ? { opacity: [0.12, 0.9, 0.12] }
                : { opacity: [0.15, 0.35, 0.15] }
              }
              transition={{ duration: isHovered ? 2 : 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.text x="18" y="24" fontSize="24" fontWeight="800"
                animate={isHovered ? { scale: [1, 1.2, 1] } : { y: [0, -2, 0] }}
                transition={{ duration: isHovered ? 1.5 : 3, repeat: Infinity, ease: 'easeInOut' }}
              >X</motion.text>
              <motion.text x="282" y="24" fontSize="24" fontWeight="800" textAnchor="end"
                animate={isHovered ? { scale: [1, 1.2, 1] } : { y: [0, 2, 0] }}
                transition={{ duration: isHovered ? 1.5 : 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              >O</motion.text>
              <motion.text x="18" y="156" fontSize="24" fontWeight="800"
                animate={isHovered ? { scale: [1, 1.2, 1] } : { y: [0, 2, 0] }}
                transition={{ duration: isHovered ? 1.5 : 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              >O</motion.text>
              <motion.text x="282" y="156" fontSize="24" fontWeight="800" textAnchor="end"
                animate={isHovered ? { scale: [1, 1.2, 1] } : { y: [0, -2, 0] }}
                transition={{ duration: isHovered ? 1.5 : 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              >X</motion.text>
            </motion.g>
          </motion.svg>
        );
      case 'hangman':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            <g transform="translate(40,24)">
              {/* Gallows - static */}
              <line x1="0" y1="110" x2="80" y2="110" stroke={pal.primary} strokeWidth="3" />
              <line x1="40" y1="110" x2="40" y2="10" stroke={pal.primary} strokeWidth="3" />
              <line x1="40" y1="10" x2="70" y2="10" stroke={pal.primary} strokeWidth="3" />
              {/* Rope - idle swinging */}
              <motion.line x1="70" y1="10" x2="70" y2="16" stroke={pal.primary} strokeWidth="2"
                animate={{ rotate: isHovered ? [-5, 5, -5] : [-2, 2, -2] }}
                transition={{ duration: isHovered ? 0.6 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '70px 10px' }}
              />
              {/* Head - idle subtle bob */}
              <motion.circle cx="70" cy="22" r="6" fill={pal.primary}
                animate={isHovered 
                  ? { opacity: [0, 1], scale: [0.8, 1] }
                  : { y: [0, 1, 0], opacity: [0.7, 0.9, 0.7] }
                }
                transition={{ duration: isHovered ? 1 : 3, repeat: Infinity, ease: 'easeInOut', delay: isHovered ? 0.5 : 0 }}
              />
              {/* Body */}
              <motion.line x1="70" y1="28" x2="70" y2="60" stroke={pal.primary} strokeWidth="3"
                animate={isHovered 
                  ? { opacity: [0, 1] }
                  : { opacity: [0.6, 0.85, 0.6] }
                }
                transition={{ duration: isHovered ? 1 : 3.5, repeat: Infinity, ease: 'easeInOut', delay: isHovered ? 1 : 0.3 }}
              />
              {/* Arms */}
              <motion.line x1="50" y1="40" x2="90" y2="40" stroke={pal.primary} strokeWidth="3"
                animate={isHovered 
                  ? { opacity: [0, 1] }
                  : { opacity: [0.5, 0.8, 0.5], rotate: [-1, 1, -1] }
                }
                transition={{ duration: isHovered ? 1 : 4, repeat: Infinity, ease: 'easeInOut', delay: isHovered ? 1.5 : 0.6 }}
                style={{ transformOrigin: '70px 40px' }}
              />
              {/* Left leg */}
              <motion.line x1="60" y1="80" x2="70" y2="60" stroke={pal.primary} strokeWidth="3"
                animate={isHovered 
                  ? { opacity: [0, 1] }
                  : { opacity: [0.45, 0.75, 0.45] }
                }
                transition={{ duration: isHovered ? 1 : 4.5, repeat: Infinity, ease: 'easeInOut', delay: isHovered ? 2 : 0.9 }}
              />
              {/* Right leg */}
              <motion.line x1="80" y1="80" x2="70" y2="60" stroke={pal.primary} strokeWidth="3"
                animate={isHovered 
                  ? { opacity: [0, 1] }
                  : { opacity: [0.4, 0.7, 0.4] }
                }
                transition={{ duration: isHovered ? 1 : 5, repeat: Infinity, ease: 'easeInOut', delay: isHovered ? 2.5 : 1.2 }}
              />
            </g>
          </motion.svg>
        );
      case 'minesweeper':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            <g transform="translate(18,18)">
              {/* Grid cells - idle shimmer */}
              <motion.rect x="0" y="0" width="28" height="28" rx="4" fill="#94a3b8"
                animate={{ opacity: isHovered ? [0.8, 1, 0.8] : [0.7, 0.85, 0.7] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.rect x="34" y="0" width="28" height="28" rx="4" fill={pal.primary}
                animate={{ opacity: isHovered ? [0.8, 1, 0.8] : [0.75, 0.9, 0.75] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              />
              <motion.rect x="68" y="0" width="28" height="28" rx="4" fill="#60a5fa"
                animate={{ opacity: isHovered ? [0.8, 1, 0.8] : [0.7, 0.88, 0.7] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              />
              {/* Mine - pulsing danger indicator */}
              <motion.circle cx="82" cy="36" r="6" fill={pal.primary}
                animate={isHovered 
                  ? { r: [6, 8, 6], opacity: [0.9, 1, 0.9], scale: [1, 1.15, 1] }
                  : { r: [6, 6.5, 6], opacity: [0.7, 0.9, 0.7] }
                }
                transition={{ duration: isHovered ? 1.4 : 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Mine spikes - idle rotation */}
              <motion.g transform="translate(82, 36)"
                animate={{ rotate: isHovered ? [0, 360] : [0, 15, 0, -15, 0] }}
                transition={{ duration: isHovered ? 3 : 8, repeat: Infinity, ease: isHovered ? 'linear' : 'easeInOut' }}
              >
                <line x1="-10" y1="0" x2="10" y2="0" stroke={pal.primary} strokeWidth="1.5" opacity="0.6" />
                <line x1="0" y1="-10" x2="0" y2="10" stroke={pal.primary} strokeWidth="1.5" opacity="0.6" />
              </motion.g>
            </g>
          </motion.svg>
        );
      case 'war-card-game':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            {/* Card stack - idle subtle movement, faster on hover */}
            <motion.g transform="translate(160,24)"
              animate={isHovered 
                ? { x: [0, 4, 0] }
                : { y: [0, -2, 0], rotate: [0, 0.5, 0] }
              }
              transition={{ duration: isHovered ? 1.6 : 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.rect x="0" y="10" width="56" height="80" rx="6" fill={pal.primary} opacity="0.08" transform="rotate(-6 28 50)"
                animate={{ opacity: isHovered ? [0.08, 0.15, 0.08] : [0.08, 0.12, 0.08] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.rect x="8" y="0" width="56" height="80" rx="6" fill={pal.primary} opacity="0.12" transform="rotate(6 36 40)"
                animate={{ opacity: isHovered ? [0.12, 0.2, 0.12] : [0.12, 0.16, 0.12] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              />
            </motion.g>
          </motion.svg>
        );
      case 'math-quiz':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            {/* Math equations - always cycling between problems */}
            <motion.g
              animate={{ opacity: 1 }}
            >
              <motion.g
                animate={isHovered 
                  ? { x: [0, -6, 0], opacity: [1, 0, 1] }
                  : { opacity: [1, 0.7, 1], y: [0, -2, 0] }
                }
                transition={{ duration: isHovered ? 2 : 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <text x="18" y="36" fontSize="20" fontWeight="800" fill={pal.secondary}>7 × 6 =</text>
                <motion.rect x="110" y="16" width="48" height="34" rx="6" fill={pal.primary} opacity="0.95"
                  animate={{ scale: isHovered ? [1, 1.05, 1] : [1, 1.02, 1] }}
                  transition={{ duration: isHovered ? 1 : 3, repeat: Infinity, ease: 'easeInOut' }}
                />
                <text x="134" y="40" fontSize="18" fontWeight="800" fill="#071226" textAnchor="middle">42</text>
              </motion.g>
              <motion.g
                animate={isHovered 
                  ? { x: [6, 0, 6], opacity: [0, 1, 0] }
                  : { opacity: [0, 0.3, 0] }
                }
                transition={{ duration: isHovered ? 2 : 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <text x="18" y="36" fontSize="20" fontWeight="800" fill={pal.secondary}>8 × 7 =</text>
                <rect x="110" y="16" width="48" height="34" rx="6" fill={pal.primary} opacity="0.95" />
                <text x="134" y="40" fontSize="18" fontWeight="800" fill="#071226" textAnchor="middle">56</text>
              </motion.g>
            </motion.g>
          </motion.svg>
        );
      case 'higher-lower':
        return (
          <motion.svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%' }}>
            <rect x="0" y="0" width="300" height="180" rx="0" fill="none" />
            {/* Card stack - idle floating, more movement on hover */}
            <motion.g transform="translate(80,30)"
              animate={isHovered 
                ? { x: [0, 4, 0] }
                : { y: [0, -3, 0], rotate: [-0.5, 0.5, -0.5] }
              }
              transition={{ duration: isHovered ? 1.6 : 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.rect x="0" y="0" width="64" height="96" rx="8" fill={pal.primary} opacity="0.12" transform="rotate(-8 32 48)"
                animate={{ opacity: isHovered ? [0.12, 0.2, 0.12] : [0.12, 0.18, 0.12] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.rect x="18" y="6" width="64" height="96" rx="8" fill={pal.secondary} opacity="0.14" transform="rotate(6 50 54)"
                animate={{ opacity: isHovered ? [0.14, 0.22, 0.14] : [0.14, 0.2, 0.14] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              />
              {/* Question mark - bouncing */}
              <motion.g transform="translate(34,20)"
                animate={isHovered 
                  ? { y: [0, -4, 0], scale: [1, 1.1, 1] }
                  : { y: [0, -2, 0], scale: [1, 1.03, 1] }
                }
                transition={{ duration: isHovered ? 1.4 : 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <text x="18" y="34" fontSize="18" fontWeight="800" fill="#071226">?</text>
              </motion.g>
            </motion.g>
          </motion.svg>
        );
      default:
        return null;
    }
  };

  const [favorites, setFavorites] = useLocalStorage('favorites', []);
  const isFavorite = Array.isArray(favorites) && favorites.includes(game.id);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });

  // prefer a per-game persisted PR in localStorage (keyed by game id), fallback to static metadata
  const _ls = (() => {
    try { return localStorage.getItem(`highScore:${game.id}`); } catch (e) { return null; }
  })();
  const storedHighScore = _ls !== null && _ls !== undefined ? Number(_ls) : (typeof game.highScore === 'number' ? game.highScore : null);
  // detect whether there is a saved/resumable state for this game
  const navigate = useNavigate();

  const resumeExists = (() => {
    try {
      // common keys used by games in the repo
      const candidates = [
        `${game.id}State`,
        `${game.id}state`,
        `gameState:${game.id}`,
        `${game.id}-state`,
        // some games use a specific key
        'tetrisState',
        'snakeState',
        // high-level pattern: 'state:<id>'
        `state:${game.id}`
      ];
      return candidates.some(k => !!localStorage.getItem(k));
    } catch (e) { return false; }
  })();

  // Badges for this game (simple local display). Returned as array of badge keys.
  const badges = getBadgesForGame(game.id) || [];

  const badgeInfo = (key) => {
    switch (key) {
      case 'played-10': return { label: 'Played 10 sessions', symbol: '🎖', bg: 'bg-amber-500' };
      case 'beat-pr': return { label: 'Beat personal record', symbol: '🔥', bg: 'bg-rose-500' };
      default: return { label: key, symbol: '🏅', bg: 'bg-gray-500' };
    }
  };

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (isFavorite) {
        setFavorites(favorites.filter(f => f !== game.id));
      } else {
        setFavorites([...(Array.isArray(favorites) ? favorites : []), game.id]);
      }
    } catch (err) {
      console.warn('favorite toggle error', err);
    }
  };

  return (
    <Link to={`/game/${game.id}`} aria-label={`Open ${game.title} game`}>
      <motion.div
        onHoverStart={() => {
          setHovered(true);
          try { if (game.componentKey) prefetchGame(game.componentKey); } catch (e) {}
        }}
        onHoverEnd={() => { setHovered(false); setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 }); }}
        className="game-card"
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        whileHover={{ y: -8, scale: 1.02 }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 25,
          opacity: { duration: 0.25 }
        }}
        style={{
          background: '#111118',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: hovered 
            ? `0 20px 40px rgba(0,0,0,0.4), 0 0 0 1px ${accentColor}40`
            : '0 4px 12px rgba(0,0,0,0.2)',
          cursor: 'pointer',
          width: '100%',
          border: hovered ? `1px solid ${accentColor}60` : '1px solid rgba(255,255,255,0.06)',
          position: 'relative',
          transition: 'box-shadow 250ms ease, border-color 250ms ease',
        }}
      >
        {/* Hover glow overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse at 30% 0%, ${accentColor}15 0%, transparent 60%)`,
            pointerEvents: 'none',
            zIndex: 1
          }}
        />

        {/* Thumbnail / Left Section */}
        <div className="game-card-thumb" style={{ 
          overflow: 'hidden', 
          position: 'relative',
          background: '#0a0a0f',
        }}>
          {/* Category accent bar */}
          <motion.div 
            animate={{ scaleX: hovered ? 1 : 0.6, opacity: hovered ? 1 : 0.7 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              top: 0, left: 0, right: 0,
              height: '3px',
              background: `linear-gradient(90deg, ${accentColor}, ${accentColor}80)`,
              zIndex: 10,
              transformOrigin: 'left',
            }}
          />
          
          {/* Image */}
          <motion.img
            src={game.thumbnail}
            alt={game.title}
            loading="lazy"
            animate={hovered ? { scale: 1.08 } : { scale: 1 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          
          {/* Gradient overlay */}
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            background: 'linear-gradient(90deg, transparent 40%, rgba(17,17,24,0.95) 100%)',
            pointerEvents: 'none',
            zIndex: 5
          }} />

          {/* Game-specific decoration overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: hovered ? 0.9 : 0.5 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 12,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderDecoration(game.id, hovered)}
          </motion.div>

          {/* Play button overlay on hover */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.8 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.4)',
              zIndex: 15,
              pointerEvents: 'none'
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: accentColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 4px 20px ${accentColor}60`
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </motion.div>

          {/* Favorite button */}
          <button
            onClick={toggleFavorite}
            aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
            style={{
              position: 'absolute', top: 8, right: 8, zIndex: 20,
              width: 32, height: 32, borderRadius: 8, border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.6)', 
              cursor: 'pointer', 
              color: isFavorite ? '#f87171' : 'rgba(255,255,255,0.7)',
              transition: 'all 150ms ease',
              backdropFilter: 'blur(4px)'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>
        </div>

        {/* Content Section */}
        <div className="game-card-content" style={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '12px 14px',
          position: 'relative',
          zIndex: 2
        }}>
          <motion.h3 
            animate={{ color: hovered ? '#ffffff' : '#e4e4e7' }}
            style={{ 
              fontSize: '0.95rem',
              fontWeight: 600,
              margin: '0 0 4px 0',
              lineHeight: 1.3
            }}
          >
            {game.title}
          </motion.h3>
          
          <p style={{ 
            fontSize: '0.8rem',
            color: '#71717a',
            margin: '0 0 10px 0',
            lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {game.description}
          </p>

          {/* Category tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: 500,
              color: accentColor,
              background: `${accentColor}15`,
              padding: '3px 8px',
              borderRadius: 4,
              textTransform: 'uppercase',
              letterSpacing: '0.03em'
            }}>
              {game.category}
            </span>
            
            {storedHighScore !== null && (
              <span style={{
                fontSize: '0.7rem',
                color: '#52525b',
              }}>
                Best: {storedHighScore}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default GameCard;