## Goal
Add a female voiceover to `public/videos/zions-staff-walkthrough.mp4` that narrates the existing 60-second Zion's Caregivers walkthrough.

## Approach
1. Write a short narration script (≈8 beats, ~60s) that matches the existing scenes: login → owner dashboard → staff clock-in → HPC tasks → service notes → mileage → MAR → paperless wrap.
2. Generate the MP3 via ElevenLabs TTS using **Sarah** (`EXAVITQu4vr4xnSDxMaL`) — warm female voice, `eleven_multilingual_v2`, stability 0.5 / similarity 0.75. `ELEVENLABS_API_KEY` is already configured.
3. Save the MP3 to `remotion/public/audio/zions-narration.mp3` and reference it from `ZionsWalkthrough.tsx` via `<Audio src={staticFile('audio/zions-narration.mp3')} />`.
4. Re-render the Remotion composition (keeping `muted: true` to avoid the sandbox's AAC encoder issue), then mux audio + video with ffmpeg:
   ```
   ffmpeg -y -i silent.mp4 -i narration.mp3 -c:v copy -c:a aac -shortest public/videos/zions-staff-walkthrough.mp4
   ```
5. Verify the final MP4 has an audio stream (`ffprobe`) and file size is reasonable.

## Out of scope
- No new ElevenLabs voice clone, no caption track, no script edits to the visual scenes, no changes to the sidebar/forms.

## Files touched
- `remotion/public/audio/zions-narration.mp3` (new, generated)
- `remotion/src/zions-walkthrough/ZionsWalkthrough.tsx` (add `<Audio>` element)
- `public/videos/zions-staff-walkthrough.mp4` (overwritten with audio version)

Scope: **Small**. Ready to implement on approval.