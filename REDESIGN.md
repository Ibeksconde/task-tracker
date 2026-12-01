# Task Tracker Redesign

## What changed and why
- **Layout:** To match our group agreed design and give a summary at a glance.
- **Status instead of checkbox:** amber "Pending" / green "Completed" badges. Completed rows are greyed out, not struck through, so they are still readable.
- **Actions:** icon buttons for Edit, Complete/Reopen, Delete. Edit swaps the title for an input with Save/Cancel; Delete asks "Delete? Yes / No" on a light red row to prevent accidental loss.
- **Styling:** all colours in CSS variables at the top of `App.css`, as agreed in our group.
- **Small fixes:** blank titles can't be added or saved.

## AI tool and prompts
- Tool: Claude
- Prompt: Provided the guide and sample image agreed in the group, then sent "I already moved the inline styles, complete the rest to look like the image".

## How I checked the AI's code
- Compared the running page against the screenshot (layout, colours, spacing).
- Tested after each change: add, edit, complete, delete (Yes and No), and all three filters.
- Confirmed the summary cards count all tasks regardless of the active filter.

## One thing the AI got wrong
The screenshot shows a "dd/mm/yy" placeholder in the due date field, but a native `<input type="date">` ignores custom placeholders and shows the browser's own locale format. The AI also delivered the code without running it, so it needed my testing to be trusted.
