export interface RehypeLottieOptions {
  useCdn?: boolean;
}

declare function rehypeLottie(
  options?: RehypeLottieOptions,
): (tree: import("hast").Root) => void;

export default rehypeLottie;
