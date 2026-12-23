import { revalidateTag } from "next/cache";

export function revalidateDamiTags(tags: string[]) {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
}
