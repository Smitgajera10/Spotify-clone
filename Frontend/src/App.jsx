import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { useCookies } from "react-cookie"
import './App.css'
import Home from './routes/Home.jsx'
import Login from './routes/Login.jsx'
import SignUp from './routes/SignUp.jsx';
import React, {Suspense , useState} from "react";
const LoggedinHome = React.lazy(() => import("./routes/LoggedinHome"));
import UploadSong from "./routes/UploadSong.jsx";
import MyMusic from "./routes/MyMusic.jsx";
import SearchPage from "./routes/SearchPage.jsx";
import songContext from "./contexts/songContext.js";
import { SearchProvider } from "./contexts/SearchContext.jsx";
import SinglePlaylistView from "./routes/SinglePlaylistView.jsx";
import TrendingContext from "./contexts/TrendingContext.js";
import TrendingSongs from "./routes/TrendingSongs.jsx";
import PlaylistMobile from "./routes/PlaylistMobile.jsx";
import SkeletonCard from "./components/SkeletonCard.jsx";
import { useAppStore } from "./store/useAppStore.js";
import { useEffect } from "react";
import { makeAuthenticatedGETRequest } from "./utils/ServerHelpers.js";

function App() {
  const [cookie, setCookie] = useCookies(["token"]);
  const [soundPlayed, setSoundPlayed] = useState(null);
  const [isPaused, setIsPaused] = useState(true);
  const [playlist, setPlaylist] = useState([]);

  const [trendingSongs, setTrendingSongs] = useState([]);
  const [trendingPlaylists, setTrendingPlaylists] = useState([]);
  const [trendingArtists, setTrendingArtists] = useState([]);
  const [trendingRadio , setTrendingRadio] = useState([]);
  const [hasFetched , setHasFetched] = useState(false);

  const setUserPlaylists = useAppStore(s => s.setUserPlaylists);
  useEffect(() => {
    (async () => {
      try {
        const res = await makeAuthenticatedGETRequest("/playlist/me");
        setUserPlaylists(res.data || []);
      } catch (e) { console.error(e); }
    })();
  }, [setUserPlaylists]);
  return (
    <>
      <BrowserRouter>
        <TrendingContext.Provider value={{ trendingSongs, setTrendingSongs, trendingPlaylists, setTrendingPlaylists, trendingArtists, setTrendingArtists, hasFetched , setHasFetched , trendingRadio , setTrendingRadio }}>
          {cookie.token ? (
            // routes for loggdin
            <SearchProvider>
              <songContext.Provider value={{ soundPlayed, setSoundPlayed, isPaused, setIsPaused, playlist, setPlaylist }}>
                <Routes>
                  <Route path='/' element={
                    <Suspense fallback={<SkeletonCard />}>
                      <LoggedinHome />
                    </Suspense>

                  } />
                  <Route path='/uploadSong' element={<UploadSong />} />
                  <Route path='/myMusic' element={<MyMusic />} />
                  <Route path='/search' element={<SearchPage />} />
                  <Route path='/library' element={<PlaylistMobile />} />
                  <Route path='/playlist/:playlistId' element={<SinglePlaylistView />} />
                  <Route path='/trending-songs' element={<TrendingSongs/>} />
                  <Route path='*' element={<Navigate to="/" />} />
                </Routes>
              </songContext.Provider>
            </SearchProvider>

          ) : (
            //routes for not login
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/login' element={<Login />} />
              <Route path='/signup' element={<SignUp />} />
              <Route path='*' element={<Navigate to="/login" />} />
            </Routes>
          )}
        </TrendingContext.Provider>
      </BrowserRouter>

    </>
  )
}




export default App
