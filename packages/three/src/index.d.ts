export interface RehypeThreeOptions {
  useCdn?: boolean;
}

declare function rehypeThree(
  options?: RehypeThreeOptions,
): (tree: import("hast").Root) => void;

export default rehypeThree;
