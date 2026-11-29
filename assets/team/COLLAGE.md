# Homepage photo collage

The existing four team portraits are the identity references. Transparent head cutouts and photographic object groups were prepared with the built-in image generation/editing tool. The original portraits remain unchanged. WebP derivatives retain alpha transparency.

Head-cutout prompt, applied to each portrait separately:

> Extract only the exact person's head, hair, ears and a short neck onto a transparent background. Remove background, clothing, shoulders and props. Preserve face, age, features, hairstyle, expression, head angle and identity. Natural photo texture, scissor-cut silhouette, no circular frame, no body, no illustration, no text or shadow.

Object-sheet prompt:

> Four separate photographic cutout groups on a transparent 2×2 sheet: chrome robotic hand with circuit board and cable; pencil, film strip and torn paper; chrome sphere, cobalt glass cube and halftone paper; steel scissors, masking tape and violet torn paper. Adult editorial magazine collage, real material textures, no cartoons, icons, faces, bodies or drawn limbs.

Published assets: `*-cutout.webp` and `*-objects.webp`. Original generated PNGs remain in the Codex generated-images folder. Hover/tap assembly is implemented in `css/home.css` and `js/home.js`.
