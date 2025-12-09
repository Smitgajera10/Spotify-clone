import { Icon } from "@iconify/react";
import React from "react";
import { useNavigate } from "react-router";

const PlaylistCard = ({ title, description, imgUrl, playlistId, owner }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate("/playlist/" + playlistId)}
      className="flex items-center bg-[#161616] rounded-xl p-3 active:bg-[#222] transition 
                 shadow-sm active:scale-[0.98]"
    >
      {/* Thumbnail */}
      {imgUrl ? (
        <img
          src={imgUrl}
          alt="Playlist"
          className="w-14 h-14 rounded-lg object-cover bg-black/40"
        />
      ) : (
        <div className="w-14 h-14 rounded-lg bg-black/40 flex items-center justify-center">
          <Icon icon="mdi:playlist-music" className="text-gray-300 text-3xl" />
        </div>
      )}

      {/* Text */}
      <div className="ml-4 flex flex-col">
        <div className="text-white font-semibold text-base truncate">
          {title}
        </div>

        <div className="text-sm text-gray-400 flex items-center space-x-1 truncate">
          <span>Playlist</span>
          <Icon icon="ph:dot-outline" />
          <span>
            {description
              ? description
              : `${owner.firstName} ${owner.lastName}`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(PlaylistCard);
