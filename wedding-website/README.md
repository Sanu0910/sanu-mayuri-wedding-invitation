# Sanu & Mayuri — animated wedding website

Open `index.html` in any browser (phone or computer). No build step, no internet needed.

## What happens
1. **Closed card**: the front of the gate-fold card (শুভ পরিণয় + Reception Invitation), covered in about a thousand butterflies, with gold sparkles.
2. **Swipe up** (or tap, scroll or press ↓): the butterflies fly up and away, the two doors swing open to show the full card, then it zooms in.
3. **The living card**: the pink arches and pillars sway gently, the couple and gazebos move, Ganesha glows, and sparkles twinkle. A few butterflies keep flying.
4. **Swipe up through the story**:
   - Welcome (invocations, শুভ পরিণয়, Sanu & Mayuri)
   - পাত্র পরিচয় (the groom)
   - পাত্রী পরিচয় (the bride)
   - সাদর আমন্ত্রণ (the invitation)
   - শুভ বিবাহ (the wedding, with a map link)
   - Save the Date (calendar and live countdown)
   - বৌভাত ও প্রীতিভোজ (the reception, with a map link)
   - যাতায়াত (travel)
   - ধন্যবাদ (thank you)

   Swipe down to go back. The dots on the right jump to any section.
5. **Music** starts with the first swipe. The ♪ button turns it on or off.

## To finish
- **Song**: put your song at `assets/music/song.mp3` and it plays automatically, looping. Without it, a soft generated tune plays: a Raag Bhupali phrase on a flute-like voice, over a tanpura drone, with temple bells.
- **Placeholders**: the lagna time, the বাসি বিয়ে date, the train or road details and the contact person are in `[brackets]` in `index.html`. Edit the text there.

## Files
- `index.html`: content (all text is here)
- `style.css`: look and animations
- `app.js`: butterflies, sparkles, doors, swipe navigation, countdown, music
- `assets/card/`: card panels rendered from the VectorCraft reception card
- `assets/layers/`: transparent layers exported from the Canva design (arches and pillars, the couple and gazebos, ornaments)
- `assets/motifs/`, `assets/fonts/`: illustrations and fonts (Li Shamim Noor, Li Alinur Bihongo, Alex Brush, EB Garamond, Marcellus)

## Testing aids
- `?step=open` shows the doors opening.
- `?step=4` jumps to section 4.
- `?shot` is a screenshot mode for headless browsers.

## Publishing
Upload the whole folder to any static host (GitHub Pages, Netlify or Vercel) and share the link.
