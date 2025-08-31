export interface Group {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  memberCount: number;
}

export interface CreateGroupData {
  name: string;
  description: string;
  isPublic: boolean;
}

export interface CreateGroupResponse {
  group: Group;
}

export interface GroupsResponse {
  groups: Group[];
}
