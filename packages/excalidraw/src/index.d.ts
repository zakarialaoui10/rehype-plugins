export interface RehypeExcalidrawOptions {
  useCdn?: boolean;
}

declare function rehypeExcalidraw(
  options?: RehypeExcalidrawOptions,
): (tree: import("hast").Root) => void;

export default rehypeExcalidraw;
