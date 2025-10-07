import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Workspace } from "../../../entities/workspace/types";
import type { RootState } from "../../../app/store";


interface WorkspaceState {
  currentWorkspace: Workspace | null;
  isWorkspaceMode: boolean;
}

const initialState: WorkspaceState = {
  currentWorkspace: null,
  isWorkspaceMode: false,
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setCurrentWorkspace: (state, action: PayloadAction<Workspace | null>) => {
      state.currentWorkspace = action.payload;
      state.isWorkspaceMode = !!action.payload;
      
      // Сохраняем в localStorage
      if (action.payload) {
        localStorage.setItem('currentWorkspaceId', String(action.payload.id));
      } else {
        localStorage.removeItem('currentWorkspaceId');
      }
    },
    
    clearWorkspace: (state) => {
      state.currentWorkspace = null;
      state.isWorkspaceMode = false;
      localStorage.removeItem('currentWorkspaceId');
    },
  },
});

export const { setCurrentWorkspace, clearWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;

// Selectors
export const selectCurrentWorkspace = (state: RootState) =>
  state.workspace.currentWorkspace;

export const selectIsWorkspaceMode = (state: RootState) =>
  state.workspace.isWorkspaceMode;

export const selectWorkspaceRole = (state: RootState) =>
  state.workspace.currentWorkspace?.role || null;
