declare interface PuterAI {
  txt2vid(prompt: string, options?: { model?: string }): Promise<HTMLVideoElement>;
  img2vid(imageUrl: string, prompt: string, options?: { model?: string }): Promise<HTMLVideoElement>;
}

declare interface Puter {
  ai: PuterAI;
}

declare const puter: Puter;
