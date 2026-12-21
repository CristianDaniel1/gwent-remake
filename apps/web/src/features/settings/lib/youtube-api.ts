import { YOUTUBE_API_URL } from '../constants/music';
import type { YouTubeApi } from '../interfaces/music';

interface YouTubeWindow {
  YT?: Partial<YouTubeApi>;
  onYouTubeIframeAPIReady?: () => void;
}

let loading: Promise<YouTubeApi> | null = null;

const readyApi = (): YouTubeApi | null => {
  const api = (window as YouTubeWindow).YT;
  return api?.Player ? (api as YouTubeApi) : null;
};

/**
 * Loads the YouTube player API once.
 *
 * @returns Resolves with the API, or rejects when the script cannot load.
 */
export const loadYouTubeApi = (): Promise<YouTubeApi> => {
  const ready = readyApi();
  if (ready) return Promise.resolve(ready);
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    const target = window as YouTubeWindow;
    const previous = target.onYouTubeIframeAPIReady;
    target.onYouTubeIframeAPIReady = () => {
      previous?.();
      const api = readyApi();
      if (api) resolve(api);
      else reject(new Error('YouTube API loaded without a player'));
    };
    const script = document.createElement('script');
    script.src = YOUTUBE_API_URL;
    script.async = true;
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('YouTube API could not load'));
    };
    document.head.append(script);
  });
  return loading;
};
