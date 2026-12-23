export interface MarkdownNode extends MarkdownTree {
  depth: string;
  type: string;
  ordered: boolean;
  value: string;
}

export interface MarkdownTree {
  children: MarkdownNode[];
}

export interface MarkdownLinkNode extends MarkdownNode {
  url: string;
}

export interface MarkdownReferenceNode extends MarkdownNode {
  identifier: string;
}

export interface MarkdownDefinitionNode extends MarkdownLinkNode {
  identifier: string;
}
