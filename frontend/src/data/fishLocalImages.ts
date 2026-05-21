/**
 * 与 frontend/public/fish 目录下的实际文件名对应（中文文件名需 URL 编码）。
 * 若你更换了文件名或扩展名，只需改此表。
 * 鲫鱼常见为 .jpg；若你使用 .webp，把 crucian_carp 改为 '鲫鱼.webp'。
 */
export const FISH_IMAGE_FILES: Record<string, string> = {
  grass_carp: '草鱼.jpg',
  silver_carp: '鲢鱼.jpg',
  bighead_carp: '鳙鱼.jpg',
  black_carp: '青鱼.jpg',
  crucian_carp: '鲫鱼.jpg',
};

export function fishPublicImageUrl(fishId: string): string {
  const file = FISH_IMAGE_FILES[fishId];
  if (!file) return `/fish/${fishId}.svg`;
  const encoded = file
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `/fish/${encoded}`;
}
