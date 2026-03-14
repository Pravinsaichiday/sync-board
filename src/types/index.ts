export type Role = 'owner' | 'member' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isOnline?: boolean;
}

export interface WorkspaceMember {
  user: User;
  role: Role;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  members: WorkspaceMember[];
  boards: Board[];
  createdAt: string;
}

export interface Board {
  id: string;
  name: string;
  workspaceId: string;
  background: string;
  isPrivate: boolean;
  members: User[];
  lists: List[];
  createdAt: string;
}

export interface List {
  id: string;
  title: string;
  boardId: string;
  position: number;
  cards: Card[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface ActivityItem {
  id: string;
  user: User;
  action: string;
  timestamp: string;
}

export interface Card {
  id: string;
  title: string;
  description: string;
  listId: string;
  position: number;
  labels: Label[];
  checklist: ChecklistItem[];
  activity: ActivityItem[];
  assignees: User[];
  dueDate?: string;
}
