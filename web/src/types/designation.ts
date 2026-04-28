// Designation types

export interface Designation {
  _id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDesignationInput {
  name: string;
}

export interface UpdateDesignationInput {
  name?: string;
  isActive?: boolean;
}
