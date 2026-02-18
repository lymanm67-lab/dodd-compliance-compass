// InVideo.ai integration - opens their editor with a pre-filled script
// No client-side video generation; user creates videos in InVideo.ai's editor

export interface InVideoConfig {
  editorUrl: string;
}

export const INVIDEO_EDITOR_URL = "https://ai.invideo.io/workspace";
