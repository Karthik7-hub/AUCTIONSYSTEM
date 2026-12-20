import React, { useId } from 'react';

/**
 * OutcomeHammerGavel - Precision 3D Gavel & Podium.
 * 
 * Simple Color Theme:
 * - SOLD: Neon Green (#22c55e)
 * - UNSOLD: Crimson Red (#ef4444)
 */
export default function OutcomeHammerGavel({
    stage = 0,
    rawPriceStr = '230',
    isSold = true,
    isThumbnail = false,
    thumbStage = null,
    animationKey = 'default'
}) {
    const activeStage = isThumbnail && thumbStage !== null ? thumbStage : stage;
    const uid = useId().replace(/:/g, '_');

    // Dynamic color tokens: Green for Sold, Red for Unsold
    const primaryColor = isSold ? '#22c55e' : '#ef4444';
    const lightColor = isSold ? '#a7f3d0' : '#fca5a5';
    const midColor = isSold ? '#4ade80' : '#f87171';
    const darkColor = isSold ? '#15803d' : '#991b1b';
    const strokeColor = isSold ? '#16a34a' : '#dc2626';

    // Unique IDs for SVG Gradients
    const neonRimId = `podiumNeonRim_${uid}`;
    const bodyGradId = `podiumBodyGrad_${uid}`;
    const topSurfaceId = `podiumTopSurface_${uid}`;
    const ambientGlowId = `podiumAmbientGlow_${uid}`;
    const auraBeamId = `auraBeamGrad_${uid}`;
    const gavelGradId = `gavelMetallicGrad_${uid}`;
    const handleGradId = `handle3dGrad_${uid}`;

    return (
        <div
            className={`live-auction__podium-arena ${isSold ? 'podium--sold' : 'podium--unsold'} ${isThumbnail ? 'podium-arena--thumbnail' : ''}`}
        >
            
            {/* ========================================================
                1. FIXED 3D PODIUM PLATFORM & 3D PRICE / PASSED TEXT
               ======================================================== */}
            <div className={`live-auction__podium-platform-wrap ${activeStage >= 1 && activeStage <= 3 ? `platform-pulse-${activeStage}` : ''} ${activeStage >= 4 ? (isSold ? 'platform-final-glow' : 'platform-final-glow--unsold') : ''}`}>
                
                {/* 3D Price / Status standing ON TOP OF the platform */}
                <div className={`live-auction__3d-price-number ${activeStage >= 4 ? 'price-number-glowing' : ''}`}>
                    {isSold ? (
                        <div className="live-auction__3d-number-row">
                            <span className="live-auction__3d-currency">₹</span>
                            <span className="live-auction__3d-value">{rawPriceStr}</span>
                            <span className="live-auction__3d-unit">L</span>
                        </div>
                    ) : (
                        <div className="live-auction__3d-number-row live-auction__3d-number-row--unsold">
                            <span className="live-auction__3d-value live-auction__3d-value--passed">PASSED</span>
                        </div>
                    )}
                </div>

                {/* SVG 3D Platform Pedestal with Layered Concentric Floor Rings */}
                <svg
                    viewBox="0 0 380 200"
                    className="live-auction__podium-svg"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        {/* Platform Rim Gradient (Green for Sold / Red for Unsold) */}
                        <linearGradient id={neonRimId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={lightColor} />
                            <stop offset="50%" stopColor={primaryColor} />
                            <stop offset="100%" stopColor={darkColor} />
                        </linearGradient>

                        {/* Podium cylinder body dark gradient */}
                        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={isSold ? "#152438" : "#241316"} />
                            <stop offset="100%" stopColor={isSold ? "#08101a" : "#120608"} />
                        </linearGradient>

                        {/* Top flat surface gradient */}
                        <linearGradient id={topSurfaceId} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={isSold ? "#1e3656" : "#35171b"} />
                            <stop offset="100%" stopColor={isSold ? "#0c1726" : "#150608"} />
                        </linearGradient>

                        {/* Ambient glow under podium */}
                        <radialGradient id={ambientGlowId} cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor={primaryColor} stopOpacity={activeStage >= 4 ? "0.95" : "0.55"} />
                            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
                        </radialGradient>

                        {/* Radiant Aura Beam Gradient */}
                        <linearGradient id={auraBeamId} x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.95" />
                            <stop offset="50%" stopColor={midColor} stopOpacity="0.5" />
                            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
                        </linearGradient>

                        {/* Gavel Metallic Gradient */}
                        <linearGradient id={gavelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={lightColor} />
                            <stop offset="25%" stopColor={midColor} />
                            <stop offset="60%" stopColor={primaryColor} />
                            <stop offset="100%" stopColor={darkColor} />
                        </linearGradient>

                        {/* Handle 3D Shaft Gradient */}
                        <linearGradient id={handleGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor={darkColor} />
                            <stop offset="30%" stopColor={midColor} />
                            <stop offset="70%" stopColor={primaryColor} />
                            <stop offset="100%" stopColor={darkColor} />
                        </linearGradient>
                    </defs>

                    {/* RADIANT UPWARD AURA BEAMS (Final State) */}
                    {activeStage >= 4 && (
                        <g className="live-auction__podium-aura-beams">
                            <polygon points="174,115 186,115 188,10 172,10" fill={`url(#${auraBeamId})`} opacity="0.95" />
                            <polygon points="150,118 162,118 118,20 106,26" fill={`url(#${auraBeamId})`} opacity="0.8" />
                            <polygon points="126,122 138,122 62,42 52,48" fill={`url(#${auraBeamId})`} opacity="0.65" />
                            <polygon points="102,128 114,128 10,70 2,78" fill={`url(#${auraBeamId})`} opacity="0.45" />

                            <polygon points="198,118 210,118 242,20 254,26" fill={`url(#${auraBeamId})`} opacity="0.8" />
                            <polygon points="222,122 234,122 298,42 308,48" fill={`url(#${auraBeamId})`} opacity="0.65" />
                            <polygon points="246,128 258,128 350,70 358,78" fill={`url(#${auraBeamId})`} opacity="0.45" />
                        </g>
                    )}

                    {/* Ambient Base Glow */}
                    <ellipse cx="180" cy="130" rx="160" ry="42" fill={`url(#${ambientGlowId})`} />

                    {/* Layered Concentric Floor Neon Rings */}
                    <ellipse cx="180" cy="148" rx="155" ry="32" stroke={primaryColor} strokeWidth="2.5" opacity="0.85" />
                    <ellipse cx="180" cy="155" rx="175" ry="36" stroke={darkColor} strokeWidth="1.8" opacity="0.5" strokeDasharray="10 6" />

                    {/* 3D Podium Body Cylinder */}
                    <path
                        d="M 40 120 L 40 142 C 40 174, 320 174, 320 142 L 320 120 Z"
                        fill={`url(#${bodyGradId})`}
                        stroke={strokeColor}
                        strokeWidth="3.5"
                    />

                    {/* Podium Top Flat Surface */}
                    <ellipse
                        cx="180"
                        cy="120"
                        rx="140"
                        ry="32"
                        fill={`url(#${topSurfaceId})`}
                        stroke={`url(#${neonRimId})`}
                        strokeWidth="4"
                    />

                    {/* Inner Target Glow Ring on Platform Top */}
                    <ellipse
                        cx="180"
                        cy="120"
                        rx="114"
                        ry="22"
                        fill="none"
                        stroke={midColor}
                        strokeWidth="2"
                        strokeDasharray="8 5"
                        opacity={activeStage >= 4 ? "0.95" : "0.7"}
                    />

                    {/* PERIMETER IMPACT SHOCKWAVES & SPARKS (Hits #1, #2, #3) */}
                    {activeStage >= 1 && activeStage <= 3 && (
                        <g key={`sparks-${activeStage}`} className={`live-auction__platform-sparks burst-stage-${activeStage}`}>
                            <ellipse cx="180" cy="120" rx="155" ry="36" stroke={primaryColor} strokeWidth="4" />
                            <ellipse cx="180" cy="120" rx="168" ry="40" stroke={midColor} strokeWidth="2.5" strokeDasharray="8 6" />
                            
                            {/* Primary Impact Rays at Strike Point */}
                            <line x1="125" y1="115" x2="70" y2="80" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
                            <line x1="125" y1="110" x2="125" y2="55" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                            <line x1="125" y1="115" x2="180" y2="80" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
                            <line x1="115" y1="120" x2="55" y2="120" stroke={midColor} strokeWidth="4" strokeLinecap="round" />
                            
                            {/* Perimeter Rays Around Right & Center of Base */}
                            <line x1="255" y1="120" x2="315" y2="120" stroke={midColor} strokeWidth="3.5" strokeLinecap="round" />
                            <line x1="235" y1="115" x2="285" y2="85" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
                            
                            {/* Spark Dots */}
                            <circle cx="80" cy="85" r="5" fill="#facc15" />
                            <circle cx="170" cy="85" r="5" fill="#facc15" />
                            <circle cx="125" cy="50" r="5.5" fill="#ffffff" />
                            <circle cx="275" cy="90" r="4.5" fill="#facc15" />
                            <circle cx="45" cy="120" r="4.5" fill={midColor} />
                            <circle cx="320" cy="120" r="4.5" fill={midColor} />
                        </g>
                    )}
                </svg>
            </div>

            {/* ========================================================
                2. AUTHENTIC TURNED 3D GAVEL HAMMER (Active for both)
               ======================================================== */}
            <div className={`live-auction__hammer-interactive-layer ${activeStage >= 4 ? 'hammer-disappeared' : 'hammer-visible'}`}>
                <svg
                    key={isThumbnail ? 'thumb' : animationKey}
                    viewBox="0 0 380 220"
                    className={`live-auction__hammer-svg ${!isThumbnail ? 'hammer-animated' : ''} stage-${activeStage}`}
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* Handle Pivot Anchor at (340, 167) */}
                    <g className="live-auction__hammer-arm-group">
                        
                        {/* Gavel Root Container translated to upper-right (245, 45) and rotated -38° */}
                        <g transform="translate(245, 45) rotate(-38)">
                            
                            {/* ====================
                                A. TURNED HANDLE
                                ==================== */}
                            
                            {/* 1. Turned Neck Rings at Socket Connection */}
                            <rect
                                x="-14"
                                y="22"
                                width="28"
                                height="8"
                                rx="4"
                                fill={`url(#${gavelGradId})`}
                                stroke={midColor}
                                strokeWidth="2"
                            />
                            <ellipse
                                cx="0"
                                cy="34"
                                rx="10"
                                ry="5"
                                fill={`url(#${gavelGradId})`}
                                stroke={midColor}
                                strokeWidth="1.5"
                            />
                            <rect
                                x="-8"
                                y="41"
                                width="16"
                                height="7"
                                rx="3.5"
                                fill={`url(#${gavelGradId})`}
                                stroke={midColor}
                                strokeWidth="1.5"
                            />

                            {/* 2. Main Tapered Handle Shaft */}
                            <path
                                d="M -7 48 L -9 125 C -9 125, 0 125, 9 125 L 7 48 Z"
                                fill={`url(#${handleGradId})`}
                                stroke={midColor}
                                strokeWidth="2"
                            />

                            {/* 3. Ergonomic Turned Swell Grip */}
                            <path
                                d="M -9 125 C -13 138, -13 147, -10 155 L 10 155 C 13 147, 13 138, 9 125 Z"
                                fill={`url(#${handleGradId})`}
                                stroke={midColor}
                                strokeWidth="2"
                            />

                            {/* Longitudinal Specular Highlight Reflection */}
                            <line
                                x1="0"
                                y1="50"
                                x2="0"
                                y2="152"
                                stroke="#ffffff"
                                strokeWidth="3"
                                strokeLinecap="round"
                                opacity="0.75"
                            />

                            {/* 4. Turned Ball Pommel Knob */}
                            <rect
                                x="-7"
                                y="155"
                                width="14"
                                height="4"
                                rx="2"
                                fill={`url(#${gavelGradId})`}
                                stroke={midColor}
                                strokeWidth="1.5"
                            />
                            <circle
                                cx="0"
                                cy="164"
                                r="11"
                                fill={`url(#${gavelGradId})`}
                                stroke={midColor}
                                strokeWidth="2.5"
                            />
                            <circle
                                cx="-2.5"
                                cy="162"
                                r="4"
                                fill="#ffffff"
                                opacity="0.45"
                            />

                            {/* ====================
                                B. TURNED MALLET HEAD
                                ==================== */}
                            <g>
                                {/* 1. Central Barrel */}
                                <rect
                                    x="-26"
                                    y="-30"
                                    width="52"
                                    height="60"
                                    rx="6"
                                    fill={`url(#${gavelGradId})`}
                                    stroke={midColor}
                                    strokeWidth="2.5"
                                />

                                {/* 2. Left & Right Inner Turned Rib Rings */}
                                <rect
                                    x="-38"
                                    y="-36"
                                    width="12"
                                    height="72"
                                    rx="6"
                                    fill={`url(#${gavelGradId})`}
                                    stroke={midColor}
                                    strokeWidth="2.5"
                                />
                                <rect
                                    x="26"
                                    y="-36"
                                    width="12"
                                    height="72"
                                    rx="6"
                                    fill={`url(#${gavelGradId})`}
                                    stroke={midColor}
                                    strokeWidth="2.5"
                                />

                                {/* Glowing White Inlay Stripes on the Turned Ribs */}
                                <rect
                                    x="-36"
                                    y="-38"
                                    width="8"
                                    height="76"
                                    rx="2.5"
                                    fill="#ffffff"
                                />
                                <rect
                                    x="28"
                                    y="-38"
                                    width="8"
                                    height="76"
                                    rx="2.5"
                                    fill="#ffffff"
                                />

                                {/* 3. Outer Stepped Collar Rings */}
                                <rect
                                    x="-50"
                                    y="-32"
                                    width="12"
                                    height="64"
                                    rx="5"
                                    fill={`url(#${gavelGradId})`}
                                    stroke={midColor}
                                    strokeWidth="2"
                                />
                                <rect
                                    x="38"
                                    y="-32"
                                    width="12"
                                    height="64"
                                    rx="5"
                                    fill={`url(#${gavelGradId})`}
                                    stroke={midColor}
                                    strokeWidth="2"
                                />

                                {/* 4. Rounded Striking Face (Left) & Crown Cap (Right) */}
                                <rect
                                    x="-64"
                                    y="-36"
                                    width="14"
                                    height="72"
                                    rx="7"
                                    fill="#ffffff"
                                    stroke={primaryColor}
                                    strokeWidth="2.5"
                                />
                                <rect
                                    x="50"
                                    y="-36"
                                    width="14"
                                    height="72"
                                    rx="7"
                                    fill={lightColor}
                                    stroke={primaryColor}
                                    strokeWidth="2.5"
                                />
                            </g>
                        </g>

                    </g>
                </svg>
            </div>

        </div>
    );
}
