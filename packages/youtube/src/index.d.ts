export interface RehypeYoutubeOptions {
  useCdn?: boolean;
}

declare function rehypeYoutube(
  options?: RehypeYoutubeOptions,
): (tree: import("hast").Root) => void;

export default rehypeYoutube;
