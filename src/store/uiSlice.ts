/**
 * UI Slice
 * Redux state for UI-related state
 */

import {createSlice, PayloadAction} from '@reduxjs/toolkit';

interface PermissionStatus {
  camera: boolean;
  microphone: boolean;
}

interface UIState {
  permissionsGranted: PermissionStatus;
  isMuted: boolean;
  isVideoEnabled: boolean;
  isFrontCamera: boolean;
  error: string | null;
  isLoading: boolean;
  showControls: boolean;
}

const initialState: UIState = {
  permissionsGranted: {
    camera: false,
    microphone: false,
  },
  isMuted: false,
  isVideoEnabled: true,
  isFrontCamera: true,
  error: null,
  isLoading: false,
  showControls: true,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setPermissions: (state, action: PayloadAction<PermissionStatus>) => {
      state.permissionsGranted = action.payload;
    },
    setMuted: (state, action: PayloadAction<boolean>) => {
      state.isMuted = action.payload;
    },
    setVideoEnabled: (state, action: PayloadAction<boolean>) => {
      state.isVideoEnabled = action.payload;
    },
    setFrontCamera: (state, action: PayloadAction<boolean>) => {
      state.isFrontCamera = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setShowControls: (state, action: PayloadAction<boolean>) => {
      state.showControls = action.payload;
    },
    clearError: state => {
      state.error = null;
    },
    resetUI: () => initialState,
  },
});

export const {
  setPermissions,
  setMuted,
  setVideoEnabled,
  setFrontCamera,
  setError,
  setLoading,
  setShowControls,
  clearError,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
