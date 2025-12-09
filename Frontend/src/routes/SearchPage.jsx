import { useRef, useEffect, useState, useContext } from "react";
import LoggedInContainer from "../containers/LoggedInContainer";
import { makeAuthenticatedGETRequest } from "../utils/ServerHelpers.js";
import SingleSongCard from "../components/SingleSongCard";
import { SearchContext } from "../contexts/SearchContext.jsx";

const SearchPage = () => {
  const searchInputRef = useRef(null);
  const { searchValue } = useContext(SearchContext);

  const [debouncedValue, setDebouncedValue] = useState("");
  const [songData, setSongData] = useState([]);
  const [loading, setLoading] = useState(false);

  // auto focus search bar
  useEffect(() => {
    if (searchInputRef.current && !searchValue) {
    searchInputRef.current.focus();
  }
  }, []);

  // debounce
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(searchValue), 500);
    return () => clearTimeout(handler);
  }, [searchValue]);

  // fetch songs
  useEffect(() => {
    if (!debouncedValue.trim()) {
      setSongData([]);
      return;
    }
    searchSong();
  }, [debouncedValue]);

  const searchSong = async () => {
    setLoading(true);

    try {
      const apiSongs = await makeAuthenticatedGETRequest(`/api/search?query=${debouncedValue}`);
      setSongData(apiSongs || []);
    } catch (err) {
      console.error("Search failed:", err);
      setSongData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoggedInContainer curActiveScreen={"search"} searchInputRef={searchInputRef}>
      <div className="p-5 pb-24">

        {/* Title */}
        {debouncedValue ? (
          <p className="text-white text-lg font-semibold mb-4">
            Results for <span className="text-blue-400">“{debouncedValue}”</span>
          </p>
        ) : (
          <p className="text-gray-400 text-base py-4">Type to search songs...</p>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-3 animate-pulse">
            {[1,2,3,4,5].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-white/10"></div>
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && songData.length > 0 && (
          <div className="space-y-2 mt-2">
            {songData.map((item) => (
              <SingleSongCard key={item._id || item.track} info={item} playSound={() => {}} />
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && debouncedValue && songData.length === 0 && (
          <div className="text-center text-gray-400 text-sm mt-10">
            No results found.
          </div>
        )}
      </div>
    </LoggedInContainer>
  );
};

export default SearchPage;
