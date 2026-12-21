# Writing stories

Every `.md` file in this folder (except this one and files starting with `_`) becomes a story at `/play/stories/<file-name>/`. Mistakes fail the build with the file and line number, so a broken story never ships.

## Front matter

```yaml
---
title: "The 2 a.m. Deploy"
summary: "One sentence for the story select panel."
tags: ["Fiction", "On-call"]
minutes: 5          # optional; estimated from the line count if omitted
mood: night         # optional cover mood for the select panel
start: start        # optional; defaults to the first scene
published: true     # set false to hide a draft
---
```

## Scenes

A scene starts with `# scene-id` (lowercase letters, numbers and dashes). Inside a scene:

| Line | Meaning |
|---|---|
| `@title The alert` | Name shown in the story map. Defaults to the first few words. |
| `@place Bedroom` | Location chip on the stage. Carries over to later scenes until changed. |
| `@time 2:07 a.m.` | Time chip on the stage. Carries over too. |
| `@mood night` | Stage colour: `night`, `dawn`, `day`, `calm`, `warm`, `screen`, `tense`. Carries over. |
| `@ending Morning, hero` | Makes this scene an ending. Endings have no choices. |
| `* [Open the laptop](laptop)` | A choice that goes to the `laptop` scene. Every non-ending scene needs at least one. |
| `Phone:: Report export timing out.` | A line spoken by "Phone". The name shows on the nameplate. |
| Any other line | Narration. **Each line is one click**, revealed letter by letter. |
| `// note` or `<!-- note -->` | A comment, ignored. |

## Text effects

Wrap words in an effect: `{wave}hello{/wave}`. `{/}` closes the most recent effect, and anything still open ends with the line. Effects can be nested.

| Effect | What it does |
|---|---|
| `{wave}` | Letters ripple up and down. |
| `{bounce}` | Letters hop in turn. |
| `{shake}` | Letters tremble. For alarms and nerves. |
| `{big}` | Larger and heavier. |
| `{small}` | Smaller and quieter. |
| `{slow}` | Typed out three times slower, for weight. |
| `{fast}` | Typed out in a rush. |
| `{fade}` | Letters fade in gently instead of appearing. |
| `{code}` | Monospace, for commands, errors and file names. |
| `**bold**` | Heavier weight. |
| `{pause}` / `{pause=900}` | Holds the typewriter for 500 ms (or the given ms, up to 5000). |

Use `\{` for a literal brace. With reduced motion turned on, moving effects become a weight change instead.

## Example

```md
# start
@title The alert
@place Bedroom
@time 2:07 a.m.
@mood night

Your phone lights up the ceiling.{pause} Then again.
Phone:: {shake}Report export timing out.{/shake} 47 retries.

* [Open the laptop](laptop)
* [Go back to sleep](snooze)
```
