// Office types

export interface Office {
  _id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOfficeInput {
  name: string;
}

export interface UpdateOfficeInput {
  name?: string;
  isActive?: boolean;
}
