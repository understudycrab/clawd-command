# Clawd

A `/clawd` command for Claude Code. Clawd, a small pixel-art crab, acts things out in a side panel.

- `/clawd dance`, `celebrate`, `nap`, `wave`, `oops`, `compact`, or `flowers` plays a ready-made move.
- `/clawd` followed by anything else asks Claude Haiku to write a new routine. This uses a little of your usage.
- `/clawd roam` lets Clawd out of the panel to wander behind the chat for a minute. `/clawd roam celebrate`, or `/clawd roam` and
  anything else, works too.
- `/clawd small` puts a tiny Clawd on the top edge of the message box, in the desktop app only. It walks, hops, waves,
  dances and naps until `/clawd bye`, and hops if you click it. `/clawd small dance`, `nap`, `wave` or `hop` keeps it to one.
- `/clawd bye` ends the show, and `/clawd help` lists the moves.

To install, run this in a terminal, not in the chat box (tested on Claude Code 2.1.355; older versions may not work):

```
claude plugin install clawd --marketplace understudycrab/clawd-command
```

The side panel and roaming have both been seen working in the Claude desktop app’s Code tab on Windows.

Small Clawd’s walking and dancing have been seen there too. Its current size and the click-to-hop have not yet been seen
in the app, and the size was worked out from one computer’s screenshot, so other text sizes or displays may differ.

This is an unofficial, fan-made mod. Clawd is Anthropic’s character; the MIT license covers this mod’s code.
