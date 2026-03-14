import { User, Workspace, Board, List, Card, Label } from '@/types';

export const currentUser: User = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex@syncboard.io',
  avatar: '',
  isOnline: true,
};

export const mockUsers: User[] = [
  currentUser,
  { id: 'u2', name: 'Sarah Chen', email: 'sarah@syncboard.io', avatar: '', isOnline: true },
  { id: 'u3', name: 'Marcus Wright', email: 'marcus@syncboard.io', avatar: '', isOnline: false },
  { id: 'u4', name: 'Priya Sharma', email: 'priya@syncboard.io', avatar: '', isOnline: true },
];

export const defaultLabels: Label[] = [
  { id: 'l1', name: 'Bug', color: 'red' },
  { id: 'l2', name: 'Feature', color: 'blue' },
  { id: 'l3', name: 'Urgent', color: 'orange' },
  { id: 'l4', name: 'Design', color: 'purple' },
  { id: 'l5', name: 'Done', color: 'green' },
];

export const mockCards: Card[] = [
  {
    id: 'c1', title: 'Design authentication flow', description: 'Create wireframes and final designs for the login/signup flow including social auth options.', listId: 'list1', position: 0,
    labels: [defaultLabels[1], defaultLabels[3]],
    checklist: [
      { id: 'ch1', text: 'Login page mockup', completed: true },
      { id: 'ch2', text: 'Signup page mockup', completed: true },
      { id: 'ch3', text: 'Forgot password flow', completed: false },
    ],
    assignees: [mockUsers[0], mockUsers[1]],
    activity: [{ id: 'a1', user: mockUsers[0], action: 'created this card', timestamp: '2025-02-15T10:00:00Z' }],
  },
  {
    id: 'c2', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment.', listId: 'list1', position: 1,
    labels: [defaultLabels[1]], checklist: [], assignees: [mockUsers[2]],
    activity: [{ id: 'a2', user: mockUsers[2], action: 'created this card', timestamp: '2025-02-14T14:00:00Z' }],
  },
  {
    id: 'c3', title: 'Implement drag and drop', description: 'Add DnD Kit for card and list reordering with smooth animations.', listId: 'list2', position: 0,
    labels: [defaultLabels[1]], checklist: [
      { id: 'ch4', text: 'Card drag within list', completed: true },
      { id: 'ch5', text: 'Card drag between lists', completed: false },
      { id: 'ch6', text: 'List reordering', completed: false },
    ],
    assignees: [mockUsers[0]],
    activity: [{ id: 'a3', user: mockUsers[0], action: 'moved this card from Backlog', timestamp: '2025-02-16T09:00:00Z' }],
  },
  {
    id: 'c4', title: 'Real-time sync with Socket.io', description: 'Implement live updates for card movements and edits.', listId: 'list2', position: 1,
    labels: [defaultLabels[1], defaultLabels[2]],
    checklist: [], assignees: [mockUsers[1], mockUsers[3]],
    activity: [],
  },
  {
    id: 'c5', title: 'Fix card modal scroll issue', description: 'Modal content overflows on smaller screens.', listId: 'list2', position: 2,
    labels: [defaultLabels[0], defaultLabels[2]],
    checklist: [], assignees: [mockUsers[3]],
    activity: [],
  },
  {
    id: 'c6', title: 'API documentation', description: 'Write comprehensive API docs using Swagger/OpenAPI.', listId: 'list3', position: 0,
    labels: [defaultLabels[4]], checklist: [], assignees: [mockUsers[2]],
    activity: [],
  },
  {
    id: 'c7', title: 'User onboarding tutorial', description: 'Create an interactive onboarding guide for new users.', listId: 'list4', position: 0,
    labels: [defaultLabels[3]], checklist: [], assignees: [mockUsers[1]],
    activity: [],
  },
];

export const mockLists: List[] = [
  { id: 'list1', title: 'Backlog', boardId: 'b1', position: 0, cards: mockCards.filter(c => c.listId === 'list1') },
  { id: 'list2', title: 'In Progress', boardId: 'b1', position: 1, cards: mockCards.filter(c => c.listId === 'list2') },
  { id: 'list3', title: 'Review', boardId: 'b1', position: 2, cards: mockCards.filter(c => c.listId === 'list3') },
  { id: 'list4', title: 'Done', boardId: 'b1', position: 3, cards: mockCards.filter(c => c.listId === 'list4') },
];

export const mockBoards: Board[] = [
  {
    id: 'b1', name: 'SyncBoard Development', workspaceId: 'w1',
    background: 'linear-gradient(135deg, hsl(217 91% 20%), hsl(263 70% 20%))',
    isPrivate: false, members: mockUsers, lists: mockLists, createdAt: '2025-01-10T00:00:00Z',
  },
  {
    id: 'b2', name: 'Marketing Campaign', workspaceId: 'w1',
    background: 'linear-gradient(135deg, hsl(142 71% 20%), hsl(199 89% 20%))',
    isPrivate: false, members: [mockUsers[0], mockUsers[1]], lists: [], createdAt: '2025-01-20T00:00:00Z',
  },
  {
    id: 'b3', name: 'Bug Tracker', workspaceId: 'w1',
    background: 'linear-gradient(135deg, hsl(0 72% 20%), hsl(25 95% 20%))',
    isPrivate: true, members: [mockUsers[0], mockUsers[2]], lists: [], createdAt: '2025-02-01T00:00:00Z',
  },
];

export const mockWorkspaces: Workspace[] = [
  {
    id: 'w1', name: 'SyncBoard Team', description: 'Main workspace for the SyncBoard project',
    members: [
      { user: mockUsers[0], role: 'owner' },
      { user: mockUsers[1], role: 'member' },
      { user: mockUsers[2], role: 'member' },
      { user: mockUsers[3], role: 'viewer' },
    ],
    boards: mockBoards,
    createdAt: '2025-01-01T00:00:00Z',
  },
  {
    id: 'w2', name: 'Personal Projects', description: 'Side projects and experiments',
    members: [{ user: mockUsers[0], role: 'owner' }],
    boards: [],
    createdAt: '2025-02-01T00:00:00Z',
  },
];
