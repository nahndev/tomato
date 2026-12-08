import { type EditorConfig, type LexicalNode, TextNode } from "lexical";

export class TimeTokenNode extends TextNode {
  $config() {
    return this.config("time-token", { extends: TextNode });
  }

  createDOM(config: EditorConfig) {
    const dom = super.createDOM(config);
    dom.className = "rounded-sm bg-soft text-soft-foreground";
    return dom;
  }
}

export function $createTimeTokenNode(text: string) {
  return new TimeTokenNode(text);
}

export function $isTimeTokenNode(node: LexicalNode | null | undefined): node is TimeTokenNode {
  return node instanceof TimeTokenNode;
}
