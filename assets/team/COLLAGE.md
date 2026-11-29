# Homepage photo collage

The existing four team portraits are the identity references. Transparent head cutouts and photographic object groups were prepared with the built-in image generation/editing tool. The original portraits remain unchanged. WebP derivatives retain alpha transparency.

Head-cutout prompt, applied to each portrait separately:

> Extract only the exact person's head, hair, ears and a short neck onto a transparent background. Remove background, clothing, shoulders and props. Preserve face, age, features, hairstyle, expression, head angle and identity. Natural photo texture, scissor-cut silhouette, no circular frame, no body, no illustration, no text or shadow.

Object-sheet prompt:

> Four separate photographic cutout groups on a transparent 2×2 sheet: chrome robotic hand with circuit board and cable; pencil, film strip and torn paper; chrome sphere, cobalt glass cube and halftone paper; steel scissors, masking tape and violet torn paper. Adult editorial magazine collage, real material textures, no cartoons, icons, faces, bodies or drawn limbs.

Published assets: `*-cutout.webp`, `*-body.webp` and the earlier `*-objects.webp`. Original generated PNGs remain in the Codex generated-images folder. The shared character component is implemented in `css/team.css` and `js/team-puppets.js`, and appears on Home and About. Anne-Fleur and Odette use the original Yoko OK-hand SVG as a gesture.

## Articulated cutouts

Bodies are now seven independently animated pieces: torso, upper arms, forearms/hands and legs. Inline SVG clipping reuses the transparent photographic source without additional downloads. Anne-Fleur instead has actual hand-authored SVG ink linework (including folds and hatching), with no photographic body. Extra chip, pencil, cube and film-strip cutouts move independently. The original head images are unchanged; their image planes tilt in perspective toward the pointer, not reconstructed 3D faces.

Each character has different spring stiffness, damping, phase and speed: stepped robotic response for Menno, fluid drawing for Anne-Fleur, slower depth/parallax for Vincent, more energetic counter-motion for Odette. Pointer position controls the individual pieces; keyboard focus and tapping can also animate a pose. Animation stops offscreen and respects reduced motion.

Small animation-workflow references sit among the cutouts: Menno has a hold square and stepped path; Anne-Fleur a linear diamond; Vincent a diamond with Bezier handles; Odette an Easy Ease hourglass and easing curve. Their pointer responses differ too: sampled jumps, direct movement, a slow curved follow and a smooth eased follow. All are native SVG, not raster assets. Symbol reference: https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animation-keyframes/keyframe-interpolation.html

The fifth character, “Ons netwerk”, represents extra makers brought in for larger productions. It has no invented human portrait: the original Yoko OK-hand is its head, with a mixed-source jacket, robotic and 3D limbs, linked-node cutout and anchor-point symbol. It uses existing transparent assets and the same independent-joint interaction. Layout: five across on desktop, three plus two on tablet, two plus two with the network centered beneath on mobile.

The four core makers are shuffled once when the page opens, not while viewing or hovering. “Ons netwerk” always stays last. Identity-specific portraits, roles, limbs, keyframes and motion parameters remain linked to the person, independently of their position in the grid.

## Character bodies

The existing head assets are unchanged. Each body was generated separately with the built-in image tool on a transparent background, with no head or face, then compressed to `*-body.webp`.

Shared prompt: single headless adult-proportioned full body from neckline to both soles, both complete arms and legs, front facing, transparent alpha background, no backdrop, floor, text, logos or extra props. The existing photographic head is added in code.

- Menno: photographic industrial robot body, weathered brushed steel, chrome joints, green circuit boards and cables, not a cute toy.
- Anne-Fleur: sophisticated editorial ink-and-pencil body, expressive hand-drawn contours, muted violet top and dark wide trousers, not a children's cartoon.
- Vincent: high-end sculptural 3D body, polished silver, translucent cobalt glass, matte lilac, geometric volumes and articulated joints.
- Odette: real-photo magazine collage body, cobalt work jacket, photographic arms, dark trousers and shoes, tactile cut edges. The motion is applied in CSS, not baked into the head image.
