# Kahasuna: design

How the app looks and why. The colours and fonts are set in `app/src/app/globals.css` and `app/src/app/layout.tsx`.

## The idea

A paper note goes through many hands in an Indian street, and one fact falls out. In the opening, the 12 December date page falls out of the pile. It then lies on the street beside the checker.

The mood comes from two videos Gaurav chose: the Neue Academy opening and the Pangram page. We took the mood and the order of the page. All drawings, words and colours are our own.

## Colours

| Name | Colour | Used for |
| --- | --- | --- |
| Paper | `#f7f3ea` | Page background |
| Ink | `#17231c` | Text |
| Soft | `#55604f` | Quiet text |
| Beak | `#cf3a1b` | The one main button, "Not found" |
| Leaf | `#0b3d2e` | Research section, message box |
| Marigold | `#ffcb3d` | Amounts, "Changed" |
| Lotus | `#f5b8d8` | Dates and times |
| Sky | `#a8d8f0` | Reference numbers, "Not sure", sample labels |
| Parrot | `#3aa868` | The parrot |
| Plum | `#3b1023` | Footer |

Text pairs have a contrast of at least 4.5 to 1. `app/tests/look.test.ts` checks them.

## Letters

- **Newsreader** for headlines.
- **Anek Devanagari** for everything else. It was made in India and has Hindi and English in one family.

Both are free (SIL Open Font License) and are served from our own site.

## The page, from top to bottom

1. **Opening:** 5 seconds, with a Skip button. It plays once per visit. Escape also skips it.
2. **First screen:** the headline and the checker, with a made-up complaint already inside.
3. **How it works:** three steps.
4. **Our research:** 21 of 40 against 0 of 40, drawn as 40 small notes each. The numbers are tested against `research/output/followup.json`. The sentence we tested can be copied here.
5. **Can you spot the lost fact?** A game with five rounds: a made-up complaint beside a real AI note from our test.
6. **Other uses:** four cards. Each opens the checker with its own sample.
7. **Where did it break?** Two to six messages in order, and the first one where each fact was lost.
8. **Footer:** stickers that fall in and can be thrown.

Under each result, a closed line called "Save or share this check" holds the small extras: the facts in one line, a reminder, a picture with the score and a file for Irys.

## The moment people remember

On the result screen, each fact that was changed or not found fades out of the person's own text, one by one, and leaves a crossed-out gap. Then the score appears.

## Rules

- One main button on each step.
- Every status has a word and an icon, never only a colour.
- Phone first, from 360 px wide.
- With reduced motion switched on, there is no opening, no fading and no falling stickers.
- Sample text always says it is made up.
- No fake reviews, no logos of companies, no numbers we did not measure.
- The parrot says what it heard, exactly. That is why it is our character.
