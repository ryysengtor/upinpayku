---
Task ID: 1
Agent: Main
Task: Remove white background blocks from character sprite animations

Work Log:
- Generated new character sprite images using z-ai image-generation CLI
- Added CSS class .character-sprite with mix-blend-mode: multiply and filter: drop-shadow()
- Replaced all drop-shadow box-shadow classes on character img elements with character-sprite class
- Added isolation-isolate to banner character containers
- Replaced grayscale-[30%] with character-sprite-muted (combines drop-shadow + grayscale)

Stage Summary:
- All character images now use mix-blend-mode: multiply which removes white backgrounds
- 11 character image instances updated across all pages
