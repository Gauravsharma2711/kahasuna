// The share card (F12), drawn in the browser: the score, one line and the address. It gets no text, quote or fact from the user.
export async function drawCard(headline: string, kept: number, total: number, sample: boolean): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const c = canvas.getContext("2d");
  if (!c) return null;
  const css = getComputedStyle(document.body);
  const color = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const display = getComputedStyle(document.querySelector("h1")!).fontFamily;
  const write = (text: string, x: number, y: number, font: string, fill: string) => { c.font = font; c.fillStyle = fill; c.fillText(text, x, y); };

  c.fillStyle = color("leaf");
  c.fillRect(0, 0, 1080, 1080);
  write(sample ? "Kahasuna, a made-up sample" : "Kahasuna", 80, 130, `500 40px ${css.fontFamily}`, color("marigold"));

  // The headline, as many lines as it needs
  c.font = `400 104px ${display}`;
  const lines = headline.split(" ").reduce<string[]>((all, word) => {
    const longer = `${all.at(-1)} ${word}`.trim();
    return c.measureText(longer).width > 920 ? [...all, word] : [...all.slice(0, -1), longer];
  }, [""]);
  lines.forEach((line, i) => write(line, 80, 300 + i * 112, `400 104px ${display}`, "#ffffff"));

  // One paper tile for each fact: whole for kept, empty for the others
  const size = Math.min(130, (920 - (total - 1) * 20) / total);
  for (let i = 0; i < total; i++) {
    c.beginPath();
    c.roundRect(80 + i * (size + 20), 730, size, size, 18);
    c.fillStyle = color("marigold");
    c.strokeStyle = "#ff8f70";
    c.lineWidth = 6;
    c.setLineDash(i < kept ? [] : [16, 12]);
    if (i < kept) c.fill();
    else c.stroke();
  }
  write("You said it. Did they hear it?", 80, 950, `400 52px ${display}`, "#ffffff");
  write("kahasuna.vercel.app", 80, 1015, `500 36px ${css.fontFamily}`, "#d7e6da");
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
