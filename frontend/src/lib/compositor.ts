import { CapturedShot, ThemeDef } from "./types";

const SHOT_WIDTH = 900;
const SHOT_HEIGHT = 460;

/**
 * Captures the current frame of two <video> elements side-by-side into a
 * single combined photo, so every shot in the strip already contains BOTH
 * participants -- never stored/returned as separate images.
 */
export function captureCombinedFrame(
  localVideo: HTMLVideoElement,
  remoteVideo: HTMLVideoElement | null,
  cssFilter: string,
  mirrorLocal: boolean
): string {
  const canvas = document.createElement("canvas");
  canvas.width = SHOT_WIDTH;
  canvas.height = SHOT_HEIGHT;
  const ctx = canvas.getContext("2d")!;
  ctx.filter = cssFilter === "none" ? "none" : cssFilter;

  const halfW = SHOT_WIDTH / 2;

  drawVideoCover(ctx, localVideo, 0, 0, halfW, SHOT_HEIGHT, mirrorLocal);
  if (remoteVideo && remoteVideo.readyState >= 2) {
    drawVideoCover(ctx, remoteVideo, halfW, 0, halfW, SHOT_HEIGHT, false);
  } else {
    // Partner feed not yet available -- soft placeholder so the demo still works solo
    ctx.filter = "none";
    ctx.fillStyle = "#241A12";
    ctx.fillRect(halfW, 0, halfW, SHOT_HEIGHT);
    ctx.fillStyle = "#E3C583";
    ctx.font = "28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("waiting for partner…", halfW + halfW / 2, SHOT_HEIGHT / 2);
    ctx.filter = cssFilter === "none" ? "none" : cssFilter;
  }

  // center divider, like the seam between two booth frames
  ctx.filter = "none";
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(halfW, 0);
  ctx.lineTo(halfW, SHOT_HEIGHT);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

function drawVideoCover(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  x: number,
  y: number,
  w: number,
  h: number,
  mirror: boolean
) {
  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;
  const videoRatio = vw / vh;
  const boxRatio = w / h;

  let sx = 0,
    sy = 0,
    sw = vw,
    sh = vh;
  if (videoRatio > boxRatio) {
    sw = vh * boxRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / boxRatio;
    sy = (vh - sh) / 2;
  }

  ctx.save();
  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.drawImage(video, sx, sy, sw, sh, x, y, w, h);
  }
  ctx.restore();
}

interface AssembleOptions {
  shots: CapturedShot[];
  theme: ThemeDef;
  caption: string;
  nameA: string;
  nameB: string;
}

/** Assembles the 4 combined shots into a single vertical photostrip PNG. */
export async function assemblePhotostrip({
  shots,
  theme,
  caption,
  nameA,
  nameB,
}: AssembleOptions): Promise<string> {
  const margin = 40;
  const gap = 24;
  const shotDisplayHeight = 320;
  const shotDisplayWidth = SHOT_WIDTH / (SHOT_HEIGHT / shotDisplayHeight);
  const footerHeight = 190;
  const stripWidth = shotDisplayWidth + margin * 2;
  const stripHeight =
    margin +
    shots.length * shotDisplayHeight +
    (shots.length - 1) * gap +
    footerHeight;

  const canvas = document.createElement("canvas");
  canvas.width = stripWidth;
  canvas.height = stripHeight;
  const ctx = canvas.getContext("2d")!;

  // background paper
  ctx.fillStyle = theme.stripBg;
  roundRect(ctx, 0, 0, stripWidth, stripHeight, 28);
  ctx.fill();

  let y = margin;
  for (const shot of shots) {
    const img = await loadImage(shot.dataUrl);
    ctx.save();
    roundRect(ctx, margin, y, shotDisplayWidth, shotDisplayHeight, 10);
    ctx.clip();
    ctx.drawImage(img, margin, y, shotDisplayWidth, shotDisplayHeight);
    ctx.restore();

    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 2;
    roundRect(ctx, margin, y, shotDisplayWidth, shotDisplayHeight, 10);
    ctx.stroke();

    y += shotDisplayHeight + gap;
  }

  // footer: names, date, caption, tiny heart
  const footerTop = y - gap + 18;
  ctx.fillStyle = theme.captionColor;
  ctx.textAlign = "center";
  ctx.font = "600 30px Georgia, serif";
  ctx.fillText(`${nameA}  ♥  ${nameB}`, stripWidth / 2, footerTop + 34);

  ctx.font = "italic 20px Georgia, serif";
  ctx.fillStyle = theme.accent;
  wrapCenteredText(ctx, caption, stripWidth / 2, footerTop + 68, stripWidth - margin * 2, 26);

  ctx.font = "16px monospace";
  ctx.fillStyle = theme.captionColor;
  ctx.globalAlpha = 0.75;
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  ctx.fillText(dateStr, stripWidth / 2, stripHeight - 30);
  ctx.globalAlpha = 1;

  return canvas.toDataURL("image/png", 1.0);
}

function wrapCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, centerX, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, centerX, y);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
