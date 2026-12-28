================================================================================
HERO BACKGROUND VIDEO — FILE REQUIREMENTS
================================================================================

This folder holds the optional looping background video for the HOME page hero
(index.html only). Nothing here is required: if these files are absent the
hero simply keeps its original navy gradient background.

CURRENTLY EMPTY
---------------
The two media files are NOT included in the repository. Drop them in here with
exactly the filenames listed below and the hero will pick them up with no code
changes. Until then the hero renders its original navy gradient, which is the
designed fallback.

--------------------------------------------------------------------------------
REQUIRED FILES
--------------------------------------------------------------------------------

1) marina-bay-hero.mp4
   - Container / codec : MP4, H.264 (AVC1), yuv420p
   - Resolution        : 1920 x 1080 (1080p), 16:9
   - Duration          : 8 to 15 seconds
   - Loop              : must loop seamlessly (last frame flows into the first)
   - Audio             : none (no audio track at all)
   - Frame rate        : 24 or 30 fps
   - File size         : under 6 MB
   - Filename must be exactly: marina-bay-hero.mp4

2) marina-bay-poster.jpg
   - Format            : JPG (baseline, progressive allowed)
   - Resolution        : 1920 x 1080 (1080p), 16:9
   - File size         : under 300 KB
   - Filename must be exactly: marina-bay-poster.jpg
   - Should be a still frame taken from the video, so the poster matches the
     first frame exactly and the transition is invisible.

--------------------------------------------------------------------------------
CONTENT NOTES
--------------------------------------------------------------------------------

- Subject: the Marina Bay, Singapore skyline. Aerial, waterfront or elevated
  wide shot works best because the hero crops the footage to fill the full
  height of the viewport.
- Keep the main subject in the vertical centre of the frame. The hero crops
  with object-fit: cover, anchored to the bottom (object-position: center
  bottom), so a lot of sky at the top will be cut away.
- Slow, steady camera movement (drone drift, gentle time-lapse of light
  changes) reads well behind body copy. Avoid fast cuts or flashing light.
- The caption "Marina Bay, Singapore" is descriptive only. Do not include
  signage, logos or branding that implies the firm owns or occupies any
  specific building.
- Do not include people who are recognisable, or any third-party logos.

--------------------------------------------------------------------------------
HOW IT IS USED
--------------------------------------------------------------------------------

- The file paths are defined in exactly one place: the HERO_VIDEO constant at
  the top of assets/js/main.js.
- The <video> element in index.html has NO src attribute in the markup.
  JavaScript assigns it only when ALL of the following are true:
    * the viewport is 768px wide or wider
    * the visitor has NOT enabled "prefers-reduced-motion"
    * navigator.connection.saveData is false
    * navigator.connection.effectiveType is not 2g / 3g / slow-2g
- Mobile, reduced-motion and slow-connection visitors receive the poster JPG
  as a static background only, and never download the MP4.
- If the MP4 fails to load, the <video> element is removed from the page and
  the hero falls back to the navy gradient (with the poster, if present).

--------------------------------------------------------------------------------
RECOMMENDED ENCODING COMMAND
--------------------------------------------------------------------------------

ffmpeg -i source.mov \
  -t 12 \
  -an \
  -vf "scale=1920:1080,fps=30" \
  -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p \
  -movflags +faststart \
  -crf 26 \
  marina-bay-hero.mp4

For the poster:

ffmpeg -i marina-bay-hero.mp4 -ss 00:00:02 -vframes 1 -q:v 4 \
  marina-bay-poster.jpg

--------------------------------------------------------------------------------
SERVER
--------------------------------------------------------------------------------

server.js serves this folder at /assets/video/ with:
  - explicit Content-Type (video/mp4, image/jpeg)
  - Accept-Ranges: bytes  (so the browser can seek/stream)
  - Cache-Control: max-age=30d, immutable
================================================================================
