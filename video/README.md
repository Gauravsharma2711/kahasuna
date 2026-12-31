# The video

A walkthrough of 2 minutes 27 seconds, made with [Remotion](https://www.remotion.dev). Gaurav speaks. The street, the parrot and the paper sounds are made by us in code. The app part is filmed on the live site with the made-up sample.

- `src/Root.tsx`: the order of the scenes, the walk along the street and the sounds.
- `src/captions.txt`: the checked subtitles. `tools/captions.py` puts them on the word times.
- `tools/check.py`: checks the subtitle times against the voice, and every number against the files in this repo.
- `tools/stills.mjs`: pictures of chosen seconds, to look at before a full render.

The voice (`public/voice.wav`), the two screen films (`public/screen-a.mp4`, `public/screen-b.mp4`) and the finished video are too big for GitHub, so they are not here. With them in place:

```sh
npm install
npx remotion render Kahasuna out/kahasuna.mp4 --color-space=bt709
```
