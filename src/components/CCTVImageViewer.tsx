import React, { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2, Move } from 'lucide-react';
import { MediaPhoto } from '../types';

interface CCTVImageViewerProps {
  photo: MediaPhoto;
  onClose: () => void;
  onBookSetup: () => void;
}

export default function CCTVImageViewer({ photo, onClose, onBookSetup }: CCTVImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVirtualFullscreen, setIsVirtualFullscreen] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  // Ref tracking for pan / touch gestures
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const positionRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);

  // Touch gesture state
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartScaleRef = useRef<number>(1);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  // Sync position and scale with refs to avoid closure state issues in event handlers
  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  // Handle native HTML5 fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFs = !!document.fullscreenElement;
      setIsNativeFullscreen(isFs);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Limit position so image doesn't drag completely off screen
  const getBoundedPosition = (x: number, y: number, currentScale: number) => {
    if (currentScale <= 1) return { x: 0, y: 0 };
    
    // Bounds depend on the container size vs image size scaled
    if (!containerRef.current || !imageRef.current) return { x, y };

    const containerRect = containerRef.current.getBoundingClientRect();
    const imageRect = imageRef.current.getBoundingClientRect();

    // Max translation depends on the excess width/height scaled
    const maxDragX = Math.max(0, (imageRect.width - containerRect.width) / 2);
    const maxDragY = Math.max(0, (imageRect.height - containerRect.height) / 2);

    return {
      x: Math.min(maxDragX + 50, Math.max(-(maxDragX + 50), x)),
      y: Math.min(maxDragY + 50, Math.max(-(maxDragY + 50), y)),
    };
  };

  // Zoom controls helper
  const handleZoomIn = () => {
    setScale((prev) => {
      const next = Math.min(5, prev + 0.5);
      if (next === prev) return prev;
      return next;
    });
  };

  const handleZoomOut = () => {
    setScale((prev) => {
      const next = Math.max(1, prev - 0.5);
      if (next === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen?.()
        .then(() => setIsNativeFullscreen(true))
        .catch((err) => {
          console.warn('Native requestFullscreen failed (could be inside sandbox iframe):', err);
          // Fallback to beautiful virtual fullscreen mode covering viewport
          setIsVirtualFullscreen(prev => !prev);
        });
    } else {
      document.exitFullscreen?.()
        .then(() => setIsNativeFullscreen(false))
        .catch((err) => console.error(err));
    }
  };

  // Handle virtual fullscreen toggle when native fullscreen isn't active
  const toggleVirtualFullscreen = () => {
    if (isNativeFullscreen) {
      document.exitFullscreen?.().catch(() => {});
    }
    setIsVirtualFullscreen(prev => !prev);
    handleReset();
  };

  // Wheel Zoom support
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 0.15;
    const direction = e.deltaY < 0 ? 1 : -1;
    
    setScale((prevScale) => {
      const newScale = Math.min(5, Math.max(1, prevScale + direction * zoomFactor));
      if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newScale;
    });
  };

  // Mouse Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || scale <= 1) return;
    e.preventDefault();
    const newX = e.clientX - dragStartRef.current.x;
    const newY = e.clientY - dragStartRef.current.y;
    setPosition(getBoundedPosition(newX, newY, scale));
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  // Touch Gestures (Pinch to Zoom and Pan)
  const getTouchDistance = (t1: React.Touch, t2: React.Touch) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getTouchCenter = (t1: React.Touch, t2: React.Touch) => {
    return {
      x: (t1.clientX + t2.clientX) / 2,
      y: (t1.clientY + t2.clientY) / 2,
    };
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch starting
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      touchStartDistRef.current = dist;
      touchStartScaleRef.current = scale;
      isDraggingRef.current = false;
    } else if (e.touches.length === 1) {
      // Drag/Pan or Double-tap checking
      const touch = e.touches[0];
      
      // Double tap check
      const now = Date.now();
      const DOUBLE_TAP_DELAY = 300;
      if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        // Toggle Zoom between 1x and 2.5x on double tap
        if (scale > 1) {
          handleReset();
        } else {
          setScale(2.5);
        }
        lastTapRef.current = 0; // prevent triple tap triggering twice
        return;
      }
      lastTapRef.current = now;

      isDraggingRef.current = true;
      dragStartRef.current = {
        x: touch.clientX - position.x,
        y: touch.clientY - position.y,
      };
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      // Pinch active
      const currentDist = getTouchDistance(e.touches[0], e.touches[1]);
      const initialDist = touchStartDistRef.current;
      
      if (initialDist > 0) {
        const factor = currentDist / initialDist;
        const newScale = Math.min(5, Math.max(1, touchStartScaleRef.current * factor));
        setScale(newScale);
        
        if (newScale === 1) {
          setPosition({ x: 0, y: 0 });
        }
      }
    } else if (e.touches.length === 1 && isDraggingRef.current && scale > 1) {
      // Single touch drag/pan when zoomed
      const touch = e.touches[0];
      const newX = touch.clientX - dragStartRef.current.x;
      const newY = touch.clientY - dragStartRef.current.y;
      
      setPosition(getBoundedPosition(newX, newY, scale));
      lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      touchStartDistRef.current = null;
    }
    if (e.touches.length === 0) {
      isDraggingRef.current = false;
      lastTouchRef.current = null;
    }
  };

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isNativeFullscreen) {
          document.exitFullscreen?.().catch(() => {});
        } else if (isVirtualFullscreen) {
          setIsVirtualFullscreen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNativeFullscreen, isVirtualFullscreen, onClose]);

  // Is active fullscreen indicator
  const isCurrentlyFullscreen = isNativeFullscreen || isVirtualFullscreen;

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-4 bg-slate-950/90 backdrop-blur-md transition-all duration-300 ${
        isVirtualFullscreen ? 'p-0' : ''
      }`}
      onClick={onClose}
      id="cctv-viewer-overlay"
    >
      <div 
        ref={containerRef}
        className={`bg-white border border-slate-900 rounded-none sm:rounded-3xl overflow-hidden shadow-2xl relative transition-all duration-300 flex flex-col ${
          isCurrentlyFullscreen 
            ? 'w-full h-full max-w-none max-h-none rounded-none border-0' 
            : 'max-w-3xl w-full'
        }`}
        onClick={(e) => e.stopPropagation()}
        id="cctv-viewer-container"
      >
        {/* Top Control Bar inside modal */}
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
          {/* Zoom Level Indicator */}
          {scale > 1 && (
            <span className="bg-slate-900/80 text-white text-[10px] font-bold font-mono px-2 py-1 rounded-md shadow-md">
              {scale.toFixed(1)}x
            </span>
          )}

          {/* Fullscreen Toggle Button */}
          <button 
            onClick={toggleVirtualFullscreen}
            className="bg-slate-900/80 text-white hover:bg-slate-950 p-2.5 rounded-full shadow-lg transition-all border border-slate-700/30 cursor-pointer"
            title={isCurrentlyFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            id="btn-viewer-fullscreen"
          >
            {isCurrentlyFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close button */}
          <button 
            onClick={onClose}
            className="bg-slate-900/80 text-white hover:bg-slate-950 p-2.5 rounded-full shadow-lg transition-all border border-slate-700/30 cursor-pointer"
            title="Close Viewer"
            id="btn-viewer-close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Image Canvas Stage */}
        <div 
          className={`relative bg-slate-950 flex-grow flex items-center justify-center overflow-hidden cursor-grab ${
            isDraggingRef.current ? 'cursor-grabbing' : ''
          } ${isCurrentlyFullscreen ? 'h-full' : 'aspect-video'}`}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          id="cctv-viewer-canvas"
        >
          {/* Zoom action guidance overlay on mobile */}
          {scale === 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/60 backdrop-blur-xs text-white text-[9px] font-medium font-mono px-3 py-1.5 rounded-full shadow-lg pointer-events-none flex items-center gap-1.5 z-40">
              <Move className="w-3 h-3 text-blue-400" />
              Pinch to Zoom • Double Tap • Drag to Pan
            </div>
          )}

          <img 
            ref={imageRef}
            src={photo.url} 
            alt={photo.title} 
            draggable={false}
            className="max-w-full max-h-full object-contain select-none transition-transform duration-100 ease-out origin-center"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            }}
            referrerPolicy="no-referrer"
          />

          {/* Floating Floating Precision Zoom Panel */}
          <div className="absolute bottom-4 right-4 z-40 bg-slate-900/90 backdrop-blur-xs border border-slate-700/50 rounded-xl p-1 shadow-2xl flex items-center gap-1">
            <button 
              onClick={handleZoomOut}
              disabled={scale <= 1}
              className={`p-2 rounded-lg text-white transition-colors cursor-pointer ${
                scale <= 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-800'
              }`}
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button 
              onClick={handleReset}
              disabled={scale === 1 && position.x === 0 && position.y === 0}
              className={`p-2 rounded-lg text-white transition-colors cursor-pointer ${
                scale === 1 && position.x === 0 && position.y === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-800'
              }`}
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button 
              onClick={handleZoomIn}
              disabled={scale >= 5}
              className={`p-2 rounded-lg text-white transition-colors cursor-pointer ${
                scale >= 5 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-800'
              }`}
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Detail Panel metadata */}
        {!isCurrentlyFullscreen && (
          <div className="p-6 sm:p-8 space-y-4 bg-white border-t border-slate-100 max-h-[40vh] overflow-y-auto">
            <div className="flex flex-wrap gap-2 items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="bg-blue-50 text-blue-800 text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border border-blue-100">
                  CCTV SECURITY DEPLOYMENT
                </span>
                <h3 className="text-xl font-black text-slate-950 tracking-tight font-display mt-2">{photo.title}</h3>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Logged: {new Date(photo.uploadedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Project Scope & Specifications</h4>
              <p className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
                {photo.description || 'Our engineers deployed high-performance surveillance hardware tailored to the client site layout to ensure 100% blindspot elimination, full-duplex audio syncing, and secure remote mobile monitoring.'}
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h5 className="text-xs font-bold text-slate-800">Interested in a similar high-security CCTV setup?</h5>
                <p className="text-[11px] text-slate-500 mt-0.5">Book a certified technician for a custom site survey & quotation.</p>
              </div>
              <button 
                onClick={onBookSetup}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer shadow-md shrink-0 w-full sm:w-auto text-center font-semibold"
              >
                Book Setup Survey
              </button>
            </div>
          </div>
        )}

        {/* Inline HUD for Fullscreen mode details */}
        {isCurrentlyFullscreen && (
          <div className="absolute bottom-4 left-4 z-40 bg-slate-950/80 backdrop-blur-xs border border-slate-800 rounded-2xl p-4 text-white max-w-sm hidden sm:block">
            <h4 className="text-xs font-bold text-blue-400 font-mono tracking-wider uppercase">CCTV Site Deployment</h4>
            <h3 className="text-sm font-bold tracking-tight mt-1">{photo.title}</h3>
            <p className="text-[10px] text-slate-300 mt-2 leading-relaxed line-clamp-3">
              {photo.description || 'Our engineers deployed high-performance surveillance hardware tailored to the client site layout to ensure 100% blindspot elimination.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
