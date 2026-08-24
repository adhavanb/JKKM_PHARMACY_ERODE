import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';

const CapsuleIcon = ({ delay, customImage, customSize }) => {
  return (
    <motion.div
      animate={{ y: [-15, 15, -15] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay }}
      className="drop-shadow-lg opacity-60 flex items-center justify-center"
    >
      {customImage ? (
        <img src={customImage} alt="Floating Capsule" className="object-contain opacity-80" style={{ width: customSize || 64, height: customSize || 64 }} />
      ) : (
        <svg width="60" height="120" viewBox="0 0 40 120">
        {/* Particles */}
        <motion.g
          animate={{ 
            y: [0, 0, 40, 40, 0], 
            opacity: [0, 0, 1, 0, 0] 
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", times: [0, 0.2, 0.5, 0.6, 1], delay }}
        >
          <circle cx="15" cy="45" r="2.5" fill="white" />
          <circle cx="25" cy="42" r="2.5" fill="#d8b4fe" />
          <circle cx="20" cy="48" r="2.5" fill="white" />
          <circle cx="23" cy="52" r="2.5" fill="#d8b4fe" />
          <circle cx="17" cy="55" r="2.5" fill="white" />
        </motion.g>

        {/* Top Half */}
        <motion.g
          animate={{ y: [0, -25, -25, 0, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", times: [0, 0.2, 0.5, 0.7, 1], delay }}
        >
          <path d="M10,50 L10,25 A10,10 0 0,1 30,25 L30,50 Z" fill="#d8b4fe" />
        </motion.g>

        {/* Bottom Half */}
        <path d="M10,50 L30,50 L30,75 A10,10 0 0,1 10,75 Z" fill="white" />
      </svg>
      )}
    </motion.div>
  );
};

const DnaIcon = ({ delay, customImage, customSize }) => {
  return (
    <motion.div
      animate={{ y: [15, -15, 15] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay }}
      className="drop-shadow-lg opacity-60 flex items-center justify-center"
    >
      <motion.div
        animate={{ rotateY: [0, 360] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="flex items-center justify-center"
      >
        {customImage ? (
          <img src={customImage} alt="Floating DNA" className="object-contain opacity-80" style={{ width: customSize || 64, height: customSize || 64 }} />
        ) : (
          <svg width="60" height="120" viewBox="0 0 40 120">
          <path d="M 10,20 C 40,45 40,75 10,100" fill="none" stroke="#d8b4fe" strokeWidth="4" strokeLinecap="round" />
          <path d="M 30,20 C 0,45 0,75 30,100" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
          
          <line x1="14" y1="35" x2="26" y2="35" stroke="#d8b4fe" strokeWidth="2.5" />
          <line x1="18" y1="48" x2="22" y2="48" stroke="white" strokeWidth="2.5" />
          <line x1="19" y1="60" x2="21" y2="60" stroke="#d8b4fe" strokeWidth="2.5" />
          <line x1="18" y1="72" x2="22" y2="72" stroke="white" strokeWidth="2.5" />
          <line x1="14" y1="85" x2="26" y2="85" stroke="#d8b4fe" strokeWidth="2.5" />
        </svg>
        )}
      </motion.div>
    </motion.div>
  );
};

const items = [
  // Left side
  { type: 'capsule', top: '15%', left: '3vw', delay: 0 },
  { type: 'dna', top: '45%', left: '5vw', delay: 1 },
  { type: 'capsule', top: '75%', left: '2vw', delay: 2 },
  
  // Right side
  { type: 'dna', top: '20%', right: '3vw', delay: 0.5 },
  { type: 'capsule', top: '55%', right: '5vw', delay: 1.5 },
  { type: 'dna', top: '80%', right: '2vw', delay: 2.5 },
];

export default function FloatingBackground() {
  const { theme } = useTheme();

  return (
    <>
      {theme?.bgType === 'video' && theme?.bgValue && theme?.bgValue !== '__video__' && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: -1 }}>
          <video
            key={theme.bgValue}
            src={theme.bgValue}
            autoPlay
            loop
            muted
            playsInline
            style={{ 
              position: 'absolute',
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)',
              minWidth: '100%',
              minHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'cover'
            }}
          />
        </div>
      )}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: -1 }}>
        {items.map((item, index) => (
          <div
            key={index}
            className="absolute"
            style={{
              top: item.top,
              left: item.left,
              right: item.right
            }}
          >
            {item.type === 'capsule' ? (
              <CapsuleIcon delay={item.delay} customImage={theme?.floatingImageCapsule} customSize={theme?.floatingSizeCapsule} />
            ) : (
              <DnaIcon delay={item.delay} customImage={theme?.floatingImageDna} customSize={theme?.floatingSizeDna} />
            )}
          </div>
        ))}
      </div>
    </>
  );
}
