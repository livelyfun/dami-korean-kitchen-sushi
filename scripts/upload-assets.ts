import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

const cloudName =
  process.env.CLOUDINARY_CLOUD_NAME ||
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing Cloudinary credentials in .env");
  process.exit(1);
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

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
  const manifestPath = path.resolve(process.cwd(), "scripts/cloudinary-manifest.json");
  let existingManifest: Record<string, unknown> = {};
  if (fs.existsSync(manifestPath)) {
    try {
      existingManifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    } catch {
      existingManifest = {};
    }
  }

  const manifest: Record<
    string,
    {
      publicId: string;
      secureUrl: string;
      optimizedUrl: string;
      width: number;
      height: number;
      format: string;
      alt: string;
    }
  > = { ...(existingManifest as Record<string, never>) };

  for (const item of assetsToUpload) {
    const absPath = path.resolve(process.cwd(), item.file);
    if (!fs.existsSync(absPath)) {
      console.warn(`Skipping missing file: ${item.file}`);
      continue;
    }

    const res = await cloudinary.uploader.upload(absPath, {
      folder: "dami",
      public_id: item.publicId,
      overwrite: true,
      resource_type: "image",
    });

    const optimizedUrl = `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,dpr_auto/${res.public_id}`;

    manifest[item.key] = {
      publicId: res.public_id,
      secureUrl: res.secure_url,
      optimizedUrl,
      width: res.width,
      height: res.height,
      format: res.format,
      alt: item.alt,
    };

    console.log(`Uploaded ${item.key} -> ${res.public_id} (${res.width}x${res.height})`);
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Saved Cloudinary manifest to ${manifestPath}`);
}

main().catch((err) => {
  console.error("Cloudinary upload failed:", err);
  process.exit(1);
});
