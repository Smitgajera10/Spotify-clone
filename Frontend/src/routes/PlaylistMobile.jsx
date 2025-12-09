import { useEffect, useState } from "react";
import { makeAuthenticatedGETRequest } from "../utils/ServerHelpers";
import LoggedInContainer from "../containers/LoggedInContainer";
import PlaylistCard from "../components/PlaylistCard";
import CreatePlaylistModel from "../models/CreatePlaylistModel";

function PlaylistMobile() {
  const [playlists, setPlaylists] = useState([]);
  const [createPlaylistModal, setCreatePlaylistModal] = useState(false);

  const getPlaylists = async () => {
    const response = await makeAuthenticatedGETRequest("/playlist/me");
    setPlaylists(response.data || []);
  };

  useEffect(() => {
    getPlaylists();
  }, []);

  return (
    <LoggedInContainer curActiveScreen={"library"}>
      <CreatePlaylistModel
        show={createPlaylistModal}
        fetchPlaylists={getPlaylists}
        onClose={() => setCreatePlaylistModal(false)}
      />

      <div className="p-5 pb-24 overflow-y-auto h-full">

        {/* Header */}
        <div className="text-white text-2xl font-bold mb-5">
          Your Library
        </div>

        {/* Playlists Section */}
        <div className="space-y-3">
          {playlists.length > 0 ? (
            playlists.map((item) => (
              <PlaylistCard
                key={item._id}
                playlistId={item._id}
                title={item.name}
                description={item.description}
                owner={item.owner}
                imgUrl={item.thumbnail}
              />
            ))
          ) : (
            /* Empty State */
            <div className="bg-[#1a1a1a] rounded-xl p-6 text-center">
              <div className="text-xl font-bold text-white mb-2">
                Create Your First Playlist
              </div>
              <div className="text-gray-400 text-sm mb-4">
                Add songs and build your collection.
              </div>

              <button
                className="bg-white text-black rounded-full px-5 py-2 font-medium active:scale-95 transition"
                onClick={() => setCreatePlaylistModal(true)}
              >
                Create Playlist
              </button>
            </div>
          )}
        </div>

        {/* Floating Add Button */}
        <button
          className="fixed bottom-20 right-6 bg-green-500 text-black font-bold rounded-full px-5 py-3 shadow-xl 
                     active:scale-95 transition"
          onClick={() => setCreatePlaylistModal(true)}
        >
          + New Playlist
        </button>
      </div>
    </LoggedInContainer>
  );
}

export default PlaylistMobile;
