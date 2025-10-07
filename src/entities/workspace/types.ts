// src/entities/workspace/types.ts

export interface Workspace {
  id: number;
  name: string;
  slug: string;
  description?: string;
  plan: 'free' | 'team' | 'enterprise';
  role?: 'member' | 'manager' | 'admin' | 'owner';
  memberCount?: number;
  goalCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: number;
  userId: number;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  role: 'member' | 'manager' | 'admin' | 'owner';
  position?: string;
  joinedAt: string;
  stats?: {
    totalContribution: number;
    stepsCount: number;
  };
}

export interface TeamGoal {
  id: number;
  workspaceId: number;
  title: string;
  description?: string;
  targetValue: number;
  currentValue: number;
  progress: number;
  category?: string;
  visibility: 'workspace' | 'team' | 'private';
  status: 'active' | 'completed' | 'archived';
  owner?: {
    id: number;
    name: string;
    avatarUrl?: string;
  };
  contributors: TeamGoalContributor[];
  stepsCount: number;
  contributorsCount: number;
  createdAt: string;
  completedAt?: string;
}

export interface TeamGoalContributor {
  id: number;
  userId: number;
  contribution: number;
  user: {
    id: number;
    name: string;
    avatarUrl?: string;
  };
}

export interface TeamGoalStep {
  id: number;
  teamGoalId: number;
  userId: number;
  value: number;
  note?: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
    avatarUrl?: string;
  };
}

export interface WorkspaceInvite {
  id: number;
  token: string;
  role: string;
  workspace: {
    id: number;
    name: string;
    slug: string;
    description?: string;
  };
  invitedBy: {
    name: string;
    avatarUrl?: string;
  };
  expiresAt: string;
  createdAt: string;
}

// DTOs
export interface CreateWorkspaceDto {
  name: string;
  slug: string;
  description?: string;
}

export interface InviteMemberDto {
  email: string;
  role: 'member' | 'manager' | 'admin';
}

export interface CreateTeamGoalDto {
  title: string;
  description?: string;
  targetValue: number;
  category?: string;
  ownerId?: number;
  visibility?: 'workspace' | 'team' | 'private';
}

export interface AddStepDto {
  value: number;
  note?: string;
}
