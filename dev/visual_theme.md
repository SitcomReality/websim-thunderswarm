# Visual Overhaul: Thunderswarm

This document defines the new "Stormpunk" visual identity for the project formerly known as Swarm Engine. The aesthetic is "Luminous Monochrome"—a world of oppressive darkness illuminated only by the living electricity of the swarm.

## Core Aesthetic: The Storm
The visual baseline is not space, nor a clean laboratory. It is a tempest. The world feels like a long-exposure photograph of a thunderstorm: deep, inky blacks, charcoal greys, and sudden, blinding streaks of light.

Everything that is passive (terrain, background, UI panels) is dark and matte.
Everything that is active (units, abilities, cursors) is luminous and glowing.

## Color System (Oklab & Hex)

### 1. The Void (Background & Terrain)
The canvas should feel deep and atmospheric, not flat.
- Background: Very dark charcoal (#111111 to #1a1a1a gradient).
- Terrain/Walls: Matte slate grey (#333333). Texture should imply scorched concrete or wet stone.
- Grid/Details: Extremely faint, almost invisible circuit lines (#222222).

### 2. The Spark (Player Swarm)
Player units are bioluminescent electricity. They should look like sparks drifting in a magnetic field.
- Core Color: Electric Blue (#88ccff).
- Glow Color: Cyan (#00ffff) with low opacity.
- Variation by Type:
  - Soldiers: Steady electric blue.
  - Scouts: Bright white-blue (hotter temperature).
  - Tanks: Deep indigo-blue (cooler, denser).
  - Healers: Soft teal/mint green (soothing energy).

### 3. The Glitch (Enemy Swarm)
Enemies are corrupted energy. They shouldn't just look red; they should look unstable.
- Core Color: Rust / Signal Red (#ff4444).
- Glow Color: Sodium Vapor Orange (#ffaa00).
- Feel: "Hot" and "Dirty" light, contrasting with the "Cool" and "Clean" light of the player.

## Component Guidelines

### User Interface (UI)
The UI must shed its current "generic game UI" skin.
- Containers: No solid opaque blocks. Use semi-transparent dark panels (blur filters) with very thin, glowing borders.
- Borders: 1px Electric Blue lines for active panels.
- Typography: Clean, geometric sans-serif. White text is never pure white (#e6e6e6). Secondary text is grey (#999999).
- Buttons: Dark conductive pads. On hover, they shouldn't just lighten; they should glow slightly at the edges.

### Effects (FX)
FX are the primary light source in the game.
- Projectiles: Not dots, but streaks of light.
- Impacts: Sudden, sharp flashes (white) fading rapidly to the faction color.
- Rings/Auras: Thin, pulsing vector lines. No filled transparent circles unless absolutely necessary for readability.
- Trails: Fast units should leave retina-burn style trails.

## Implementation Plan
1. Global CSS Variables: Define the Oklab/Hex palette in `base-ui.css`.
2. Canvas Rendering: Update `Renderer.js` to support glow effects (shadowBlur/shadowColor) for specific high-value units or FX.
3. Terrain Update: Replace the noise-based cave generation visuals with a "circuit-board" or "storm-grid" aesthetic (dark walls, faint grid lines).
4. Particle System: Tune particles to be additive blending (lighter when overlapping) to simulate light intensity.

