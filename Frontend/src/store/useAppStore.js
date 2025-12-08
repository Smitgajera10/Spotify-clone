import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Howl } from "howler";

/* =================================================
   PLAYER SLICE
================================================= */
const createPlayerSlice = (set, get) => ({
  currentSong: null,
  soundInstance: null,
  isPaused: true,

  playlistQueue: [],
  queueIndex: -1,

  volume: 1,
  repeatMode: "off", // off | one | all
  shuffle: false,

  /* MAIN PLAY FUNCTION */
  playSong: (song) => {
    const oldSound = get().soundInstance;
    if (oldSound) {
      try { oldSound.unload(); } catch {}
    }

    const howl = new Howl({
      src: [song.track],
      html5: true,
      volume: get().volume,
      onend: () => get().handleSongEnd(),
      onplay: () => set({ isPaused: false }),
      onpause: () => set({ isPaused: true }),
    });

    set({
      currentSong: song,
      soundInstance: howl,
      isPaused: false,
    });

    howl.play();

    // Update index in queue
    const idx = get().playlistQueue.findIndex((s) => s._id === song._id);
    if (idx !== -1) set({ queueIndex: idx });
  },

  /* HANDLE AUTO END */
  handleSongEnd: () => {
    const { repeatMode, playlistQueue, queueIndex } = get();

    if (repeatMode === "one") {
      get().playSong(playlistQueue[queueIndex]);
      return;
    }

    if (queueIndex < playlistQueue.length - 1) {
      get().playNext();
    } else if (repeatMode === "all") {
      set({ queueIndex: 0 });
      get().playSong(playlistQueue[0]);
    } else {
      set({ isPaused: true });
    }
  },

  /* PLAYBACK CONTROLS */
  togglePause: () => {
    const { soundInstance, isPaused } = get();
    if (!soundInstance) return;
    isPaused ? soundInstance.play() : soundInstance.pause();
    set({ isPaused: !isPaused });
  },

  stop: () => {
    const inst = get().soundInstance;
    if (inst) inst.stop();
    set({ isPaused: true });
  },

  setVolume: (v) => {
    set({ volume: v });
    const inst = get().soundInstance;
    if (inst) inst.volume(v);
  },

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  setRepeat: (mode) => set({ repeatMode: mode }),

  /* QUEUE CONTROL */
  setQueue: (songs, autoplay = true) => {
    if (!Array.isArray(songs) || songs.length === 0) return;

    const shuffled = get().shuffle ? shuffleArray(songs) : songs;

    set({
      playlistQueue: shuffled,
      queueIndex: 0,
    });

    if (autoplay) {
      get().playSong(shuffled[0]);
    }
  },

  setPlaylistQueue: (songs) => set({
    playlistQueue: songs,
    queueIndex: 0,
  }),

  addToQueue: (song) =>
    set((s) => ({
      playlistQueue: [...s.playlistQueue, song],
    })),

  playNext: () => {
    const { playlistQueue, queueIndex, shuffle } = get();

    if (shuffle) {
      const random =
        Math.floor(Math.random() * playlistQueue.length);
      set({ queueIndex: random });
      get().playSong(playlistQueue[random]);
      return;
    }

    if (queueIndex < playlistQueue.length - 1) {
      const nextSong = playlistQueue[queueIndex + 1];
      set({ queueIndex: queueIndex + 1 });
      get().playSong(nextSong);
    }
  },

  playPrevious: () => {
    const { playlistQueue, queueIndex } = get();

    if (queueIndex > 0) {
      const prevSong = playlistQueue[queueIndex - 1];
      set({ queueIndex: queueIndex - 1 });
      get().playSong(prevSong);
    }
  },
});

/* Shuffle helper */
function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

/* =================================================
   PLAYLIST SLICE
================================================= */
const createPlaylistSlice = (set) => ({
  userPlaylists: [],
  setUserPlaylists: (list) => set({ userPlaylists: list }),
  addUserPlaylist: (p) =>
    set((s) => ({ userPlaylists: [...s.userPlaylists, p] })),
});

/* =================================================
   SEARCH SLICE
================================================= */
const createSearchSlice = (set) => ({
  searchValue: "",
  setSearchValue: (q) => set({ searchValue: q }),

  searchResults: [],
  setSearchResults: (r) => set({ searchResults: r }),
});

/* =================================================
   TRENDING SLICE
================================================= */
const createTrendingSlice = (set) => ({
  trendingSongs: [],
  setTrendingSongs: (songs) => set({ trendingSongs: songs }),
});

/* =================================================
   UI SLICE
================================================= */
const createUiSlice = (set) => ({
  showCreatePlaylistModal: false,
  setShowCreatePlaylistModal: (v) =>
    set({ showCreatePlaylistModal: v }),

  showAddToPlaylistModal: false,
  setShowAddToPlaylistModal: (v) =>
    set({ showAddToPlaylistModal: v }),
});

/* =================================================
   FINAL STORE
================================================= */

export const useAppStore = create(
  persist(
    (set, get) => ({
      ...createPlayerSlice(set, get),
      ...createPlaylistSlice(set, get),
      ...createSearchSlice(set, get),
      ...createTrendingSlice(set, get),
      ...createUiSlice(set, get),
    }),

    {
      name: "spotify-clone-store",
      partialize: (state) => ({
        currentSong: state.currentSong,
        playlistQueue: state.playlistQueue,
        userPlaylists: state.userPlaylists,
        volume: state.volume,
      }),
    }
  )
);
