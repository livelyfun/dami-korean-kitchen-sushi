import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

interface SegmentSpec {
  imagePath: string;
  durationSec: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  zoomDirection: "in" | "out" | "pan-right" | "pan-left";
}

interface VideoSpec {
  outputFile: string;
  posterFile: string;
  segments: SegmentSpec[];
}

const ROOT = process.cwd();
const VIDEO_DIR = path.join(ROOT, "public/videos");
const POSTER_DIR = path.join(ROOT, "public/images/videos");
const TMP_DIR = path.join(ROOT, ".tmp-video-build");

const FONT_SERIF_BOLD = "/usr/share/fonts/google-noto/NotoSerif-Bold.ttf";
const FONT_SANS_SEMI = "/usr/share/fonts/google-noto/NotoSans-SemiBold.ttf";
const FONT_SANS_REG = "/usr/share/fonts/google-noto/NotoSans-Regular.ttf";

function escDrawtext(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\u2019")
    .replace(/%/g, "\\%");
}

function buildZoomFilter(seg: SegmentSpec, fps = 30): string {
  const frames = Math.round(seg.durationSec * fps);
  // Pre-scale to 2560x1440 covering 16:9 cleanly so zoompan has crisp detail and zero distortion
  const preScale =
    "scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440,setsar=1";

  let zoomExpr = "min(zoom+0.0008,1.12)";
  let xExpr = "iw/2-(iw/zoom/2)";
  const yExpr = "ih/2-(ih/zoom/2)";

  if (seg.zoomDirection === "out") {
    zoomExpr = `if(eq(on,1),1.12,max(1.0,zoom-0.0008))`;
  } else if (seg.zoomDirection === "pan-right") {
    zoomExpr = "1.10";
    xExpr = `(iw-iw/zoom)*on/${Math.max(frames, 1)}`;
  } else if (seg.zoomDirection === "pan-left") {
    zoomExpr = "1.10";
    xExpr = `(iw-iw/zoom)*(1-on/${Math.max(frames, 1)})`;
  }

  return [
    preScale,
    `zoompan=z='${zoomExpr}':x='${xExpr}':y='${yExpr}':d=${frames}:s=1280x720:fps=${fps}`,
    "format=yuv420p",
  ].join(",");
}

function buildOverlayFilters(seg: SegmentSpec, mode: "hero" | "card"): string {
  const eyebrow = escDrawtext(seg.eyebrow);
  const title = escDrawtext(seg.title);
  const subtitle = escDrawtext(seg.subtitle);

  if (mode === "hero") {
    // Clean top-right editorial micro-badge so hero left-side H1 typography has zero overlap
    return [
      "drawbox=x=700:y=28:w=540:h=68:color=0x141416@0.72:t=fill",
      "drawbox=x=716:y=46:w=4:h=32:color=0xF2CB78@1.0:t=fill",
      `drawtext=fontfile='${FONT_SANS_SEMI}':text='${eyebrow}':x=732:y=38:fontsize=14:fontcolor=0xF2CB78`,
      `drawtext=fontfile='${FONT_SERIF_BOLD}':text='${title}':x=732:y=60:fontsize=22:fontcolor=0xFFFFFF`,
    ].join(",");
  }

  // Subtle dark cinematic bottom gradient bar + gold accent rule + crisp editorial captions
  return [
    "drawbox=x=0:y=515:w=1280:h=205:color=0x141416@0.78:t=fill",
    "drawbox=x=64:y=545:w=56:h=3:color=0xF2CB78@1.0:t=fill",
    `drawtext=fontfile='${FONT_SANS_SEMI}':text='${eyebrow}':x=134:y=536:fontsize=19:fontcolor=0xF2CB78`,
    `drawtext=fontfile='${FONT_SERIF_BOLD}':text='${title}':x=64:y=572:fontsize=38:fontcolor=0xFFFFFF`,
    `drawtext=fontfile='${FONT_SANS_REG}':text='${subtitle}':x=64:y=628:fontsize=21:fontcolor=0xE4E4E7`,
  ].join(",");
}

function renderSegmentClip(seg: SegmentSpec, outPath: string, mode: "hero" | "card") {
  const absImg = path.join(ROOT, seg.imagePath);
  if (!fs.existsSync(absImg)) {
    throw new Error(`Missing source image for video segment: ${seg.imagePath}`);
  }

  const vf = `${buildZoomFilter(seg, 30)},${buildOverlayFilters(seg, mode)}`;

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loop",
      "1",
      "-i",
      absImg,
      "-t",
      seg.durationSec.toFixed(2),
      "-vf",
      vf,
      "-r",
      "30",
      "-c:v",
      "libopenh264",
      "-b:v",
      "2400k",
      "-pix_fmt",
      "yuv420p",
      "-an",
      outPath,
    ],
    { stdio: "pipe" }
  );
}

function assembleVideo(spec: VideoSpec) {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  fs.mkdirSync(POSTER_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const mode = spec.outputFile.includes("dami-hero-cinematic") ? "hero" : "card";
  const segPaths: string[] = [];
  spec.segments.forEach((seg, idx) => {
    const segOut = path.join(TMP_DIR, `${path.basename(spec.outputFile, ".mp4")}-seg-${idx}.mp4`);
    renderSegmentClip(seg, segOut, mode);
    segPaths.push(segOut);
  });

  const fadeDur = 0.5;
  const inputs: string[] = [];
  for (const p of segPaths) {
    inputs.push("-i", p);
  }

  const filterParts: string[] = [];
  let prevLabel = "[0:v]";
  let offsetAcc = 0;

  for (let i = 1; i < segPaths.length; i++) {
    offsetAcc += spec.segments[i - 1].durationSec - fadeDur;
    const outLabel = i === segPaths.length - 1 ? "[vout]" : `[v${i}]`;
    filterParts.push(
      `${prevLabel}[${i}:v]xfade=transition=fade:duration=${fadeDur}:offset=${offsetAcc.toFixed(2)}${outLabel}`
    );
    prevLabel = outLabel;
  }

  const totalDur =
    spec.segments.reduce((sum, s) => sum + s.durationSec, 0) -
    fadeDur * (spec.segments.length - 1);

  // Subtle warm pentatonic ambient chord pad (D-F#-A-E soft low volume -28dB) for clean AAC stream
  const audioExpr =
    "0.04*sin(2*PI*146.83*t)+0.03*sin(2*PI*220.00*t)+0.025*sin(2*PI*293.66*t)+0.02*sin(2*PI*329.63*t)";
  filterParts.push(
    `aevalsrc='${audioExpr}':s=44100:d=${totalDur.toFixed(2)},afade=t=in:st=0:d=1.2,afade=t=out:st=${Math.max(0, totalDur - 1.5).toFixed(2)}:d=1.5[aout]`
  );

  const outAbs = path.join(ROOT, spec.outputFile);
  execFileSync(
    "ffmpeg",
    [
      "-y",
      ...inputs,
      "-filter_complex",
      filterParts.join(";"),
      "-map",
      "[vout]",
      "-map",
      "[aout]",
      "-r",
      "30",
      "-c:v",
      "libopenh264",
      "-b:v",
      "2400k",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-ar",
      "44100",
      "-movflags",
      "+faststart",
      "-t",
      totalDur.toFixed(2),
      outAbs,
    ],
    { stdio: "pipe" }
  );

  // Extract crisp JPEG poster frame from 1.2s mark
  const posterAbs = path.join(ROOT, spec.posterFile);
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-ss",
      "1.2",
      "-i",
      outAbs,
      "-frames:v",
      "1",
      "-q:v",
      "3",
      posterAbs,
    ],
    { stdio: "pipe" }
  );

  console.log(`Generated ${spec.outputFile} (${totalDur.toFixed(1)}s) & poster ${spec.posterFile}`);
}

function main() {
  const specs: VideoSpec[] = [
    {
      outputFile: "public/videos/dami-hero-cinematic.mp4",
      posterFile: "public/images/videos/poster-hero.jpg",
      segments: [
        {
          imagePath: "public/images/hero-bibimbap.jpg",
          durationSec: 3.4,
          eyebrow: "DAMI KOREAN KITCHEN & SUSHI · BUCHAREST",
          title: "Sizzling Stone-Pot Dolsot Bibimbap",
          subtitle: "Traditional Seoul recipes & warm hospitality in Dorobanți",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/maps/maps-photo-5.jpg",
          durationSec: 3.2,
          eyebrow: "STRADA GRIGORE ALEXANDRESCU 106A",
          title: "Our Intimate Sector 1 Dining Room",
          subtitle: "Rated 4.6 / 5 across 480+ Bucharest guest reviews",
          zoomDirection: "pan-right",
        },
        {
          imagePath: "public/images/hero-kbbq.jpg",
          durationSec: 3.2,
          eyebrow: "KOREAN B.B.Q HEARTH",
          title: "24-Hour Pear-Marinated Beef Bulgogi",
          subtitle: "Served with house-fermented kimchi & crisp ssam wraps",
          zoomDirection: "out",
        },
        {
          imagePath: "public/images/maps/maps-photo-7.jpg",
          durationSec: 3.0,
          eyebrow: "CARAMELIZED TO ORDER",
          title: "Authentic Flavors on Cast Iron",
          subtitle: "Weekday Lunch Specials Mon–Fri 12:00 – 16:00",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/hero-sushi.jpg",
          durationSec: 3.2,
          eyebrow: "ARTISAN SUSHI BAR",
          title: "Fresh Salmon Sashimi & Aburi Oshi",
          subtitle: "Two culinary worlds crafted fresh at one Bucharest table",
          zoomDirection: "pan-left",
        },
      ],
    },
    {
      outputFile: "public/videos/dami-location-map-tour.mp4",
      posterFile: "public/images/videos/poster-location.jpg",
      segments: [
        {
          imagePath: "public/images/maps/maps-place-overview.png",
          durationSec: 4.0,
          eyebrow: "GOOGLE MAPS · 4.6 STARS (480+ REVIEWS)",
          title: "Find Dami in Dorobanți, Bucharest",
          subtitle: "Strada Grigore Alexandrescu 106A, Sector 1, 010627",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/maps/maps-pin-street-17z.png",
          durationSec: 4.0,
          eyebrow: "6 MIN WALK FROM PIAȚA VICTORIEI METRO",
          title: "Steps from Calea Dorobanți & Iancu de Hunedoara",
          subtitle: "Coordinates: 44.451934, 26.0982053 · Piața Romană 9 min",
          zoomDirection: "out",
        },
        {
          imagePath: "public/images/maps/maps-photo-5.jpg",
          durationSec: 4.0,
          eyebrow: "STEP INSIDE OUR DINING ROOM",
          title: "Hanok-Inspired Counter & Warm Seating",
          subtitle: "Indoor Dining · Korean BBQ Tables · Sushi Bar Counter",
          zoomDirection: "pan-right",
        },
        {
          imagePath: "public/images/maps/maps-photo-2.jpg",
          durationSec: 4.0,
          eyebrow: "FRESHLY PREPARED DAILY",
          title: "Kimchi Jjigae, Banchan & Seoul Classics",
          subtitle: "Open Mon–Sat 12:00 – 22:00 · Sunday 12:00 – 21:00",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/maps/maps-photo-6.jpg",
          durationSec: 4.0,
          eyebrow: "RESERVATIONS & TAKEAWAY",
          title: "Book Online or Call +40 770 282 015",
          subtitle: "Weekday Korean Dosirak & Sushi Bento Lunch from 54 lei",
          zoomDirection: "pan-left",
        },
      ],
    },
    {
      outputFile: "public/videos/dami-signature-craft.mp4",
      posterFile: "public/images/videos/poster-signature.jpg",
      segments: [
        {
          imagePath: "public/images/dish-kimchi-jjigae.jpg",
          durationSec: 3.6,
          eyebrow: "SIGNATURE STEW · 58 LEI (480 G)",
          title: "Kimchi Jjigae · Slow-Simmered Broth",
          subtitle: "72-hour house-fermented kimchi, pork belly & silky tofu",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/dish-bulgogi.jpg",
          durationSec: 3.6,
          eyebrow: "CHEF'S CLASSIC · 79 LEI (380 G)",
          title: "Prime Beef Bulgogi · Soy & Pear Glaze",
          subtitle: "Toasted sesame oil, garlic & crisp spring onions",
          zoomDirection: "out",
        },
        {
          imagePath: "public/images/dish-sushi-platter.jpg",
          durationSec: 3.6,
          eyebrow: "SUSHI BAR SIGNATURE · 115 LEI (420 G)",
          title: "Dami Sushi & Aburi Oshi Platter",
          subtitle: "Norwegian salmon nigiri, seared oshi & dragon maki",
          zoomDirection: "pan-right",
        },
        {
          imagePath: "public/images/dish-tteokbokki.jpg",
          durationSec: 3.4,
          eyebrow: "SEOUL STREET CLASSIC · 56 LEI (350 G)",
          title: "Velvety Gochujang Seoul Tteokbokki",
          subtitle: "Chewy rice cakes, savory chili glaze & soft egg",
          zoomDirection: "in",
        },
        {
          imagePath: "public/images/maps/maps-photo-3.jpg",
          durationSec: 3.4,
          eyebrow: "KIMBAP, BANCHAN & SOJU PAIRINGS",
          title: "Reserve Your Table at Dami Bucharest",
          subtitle: "Strada Grigore Alexandrescu 106A · /reservations",
          zoomDirection: "pan-left",
        },
      ],
    },
  ];

  for (const spec of specs) {
    assembleVideo(spec);
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log("All 3 cinematic MP4 videos generated cleanly.");
}

main();
