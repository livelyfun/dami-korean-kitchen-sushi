import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  getAwsMediaBucket,
  getMediaCdnBaseUrl,
  isAwsMediaConfigured,
  uploadBufferToS3,
} from "../src/lib/aws-media";

if (!isAwsMediaConfigured()) {
  console.error("Missing AWS_S3_BUCKET in .env");
  process.exit(1);
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

const assetsToUpload = [
  {
    key: "dami-logo",
    file: "public/images/dami-logo.png",
    publicId: "dami-logo",
    alt: "Dami Korean Kitchen & Sushi Logo — Korean B.B.Q, Sushi Bar, Lunch Special",
  },
  {
    key: "hero-bibimbap",
    file: "public/images/hero-bibimbap.jpg",
    publicId: "hero-bibimbap",
    alt: "Sizzling Dolsot Bibimbap served in a matte black stone bowl with gochujang and chopsticks on dark charcoal slate",
  },
  {
    key: "hero-kbbq",
    file: "public/images/hero-kbbq.jpg",
    publicId: "hero-kbbq",
    alt: "Authentic Korean BBQ Beef Bulgogi and Samgyeopsal platter with kimchi and ssamjang on dark slate",
  },
  {
    key: "hero-sushi",
    file: "public/images/hero-sushi.jpg",
    publicId: "hero-sushi",
    alt: "Artisan Salmon Sashimi, Ebi Oshi, and Signature Dragon Roll on matte black slate at Dami Sushi Bar",
  },
  {
    key: "dish-kimchi-jjigae",
    file: "public/images/dish-kimchi-jjigae.jpg",
    publicId: "dish-kimchi-jjigae",
    alt: "Steaming Kimchi Jjigae with pork belly, tofu, and scallions in a matte black ceramic bowl",
  },
  {
    key: "dish-bulgogi",
    file: "public/images/dish-bulgogi.jpg",
    publicId: "dish-bulgogi",
    alt: "Caramelized Korean Beef Bulgogi with sesame seeds and scallions on a matte black plate",
  },
  {
    key: "dish-sushi-platter",
    file: "public/images/dish-sushi-platter.jpg",
    publicId: "dish-sushi-platter",
    alt: "Chef's Salmon Nigiri, Oshi Pressed Sushi, and Dragon Maki Rolls on a matte black ceramic plate",
  },
  {
    key: "dish-tteokbokki",
    file: "public/images/dish-tteokbokki.jpg",
    publicId: "dish-tteokbokki",
    alt: "Spicy Gochujang Tteokbokki rice cakes with soft egg and sesame in a matte black ceramic bowl",
  },
  {
    key: "poster-hero",
    file: "public/images/videos/poster-hero.jpg",
    publicId: "poster-hero",
    alt: "Dami Korean Kitchen & Sushi Cinematic Hero Showcase Poster",
  },
  {
    key: "poster-location",
    file: "public/images/videos/poster-location.jpg",
    publicId: "poster-location",
    alt: "Dami Bucharest Dorobanti Google Maps Location Tour Poster",
  },
  {
    key: "poster-signature",
    file: "public/images/videos/poster-signature.jpg",
    publicId: "poster-signature",
    alt: "Dami Signature Dishes Culinary Craft Film Poster",
  },
  {
    key: "maps-interior",
    file: "public/images/maps/maps-photo-5.jpg",
    publicId: "maps-interior",
    alt: "Interior dining room of Dami Korean Kitchen & Sushi in Dorobanti, Bucharest",
  },
  {
    key: "maps-table-spread",
    file: "public/images/maps/maps-photo-2.jpg",
    publicId: "maps-table-spread",
    alt: "Kimchi Jjigae, Kimchi Bokkeumbap, and Korean Banchan served at Dami Bucharest",
  },
  {
    key: "maps-pin-street",
    file: "public/images/maps/maps-pin-street-17z.png",
    publicId: "maps-pin-street",
    alt: "Google Maps pin for Dami on Strada Grigore Alexandrescu 106A, Bucharest",
  },
];

async function main() {
  const bucket = getAwsMediaBucket();
  const cdnBase = getMediaCdnBaseUrl();
  console.log(`Uploading ${assetsToUpload.length} assets to s3://${bucket}/dami/ (CDN: ${cdnBase})...`);

  const manifestPath = path.resolve(process.cwd(), "scripts/aws-media-manifest.json");
  const manifest: Record<
    string,
    {
      storageKey: string;
      secureUrl: string;
      optimizedUrl: string;
      width: number | null;
      height: number | null;
      format: string;
      alt: string;
    }
  > = {};

  for (const item of assetsToUpload) {
    const absPath = path.resolve(process.cwd(), item.file);
    if (!fs.existsSync(absPath)) {
      console.warn(`Skipping missing file: ${item.file}`);
      continue;
    }

    const ext = path.extname(absPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    const format = ext.replace(/^\./, "") || "bin";
    const storageKey = `dami/${item.publicId}${ext}`;
    const buffer = fs.readFileSync(absPath);

    const { url } = await uploadBufferToS3({
      buffer,
      key: storageKey,
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
    });

    manifest[item.key] = {
      storageKey,
      secureUrl: url,
      optimizedUrl: url,
      width: null,
      height: null,
      format,
      alt: item.alt,
    };

    console.log(`Uploaded ${item.key} -> ${storageKey} (${buffer.length} bytes, ${contentType})`);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Saved AWS media manifest to ${manifestPath} (${Object.keys(manifest).length} assets).`);
}

main().catch((err) => {
  console.error("AWS S3 upload failed:", err);
  process.exit(1);
});
