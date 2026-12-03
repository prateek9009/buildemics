export type ProjectType = "research" | "project";

export interface StudentProject {
  title: string;
  description: string;
  type: ProjectType;
  link?: string;
  tags: string[];
}

export interface StudentLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
  other?: string;
}
