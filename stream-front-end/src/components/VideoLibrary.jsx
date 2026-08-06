import React, { useState, useEffect } from "react";
import axios from "axios";
import VideoPlayer from "./VideoPlayer";
import { Button, Spinner } from "flowbite-react";

function VideoLibrary({ onBackToHome }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVideo, setSelectedVideo] = useState(null);

  // Fetch videos from backend
  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/v1/videos");
      setVideos(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError("Failed to load video library. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 text-white">
      {/* Header and Back navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-5 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            Video Playback Library
          </h2>
          <p className="text-slate-400 text-sm mt-1">Explore and stream your uploaded adaptive HLS media files</p>
        </div>
        <Button 
          onClick={onBackToHome}
          className="mt-4 sm:mt-0 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white transition-all rounded-lg"
        >
          ← Back to Home
        </Button>
      </div>

      {/* Main Streaming Player Area */}
      {selectedVideo && (
        <div className="mb-10 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-2xl transition-all duration-500">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <div>
              <span className="text-xs font-semibold text-violet-400 uppercase tracking-widest">Now Playing</span>
              <h3 className="text-2xl font-bold text-slate-100">{selectedVideo.title}</h3>
            </div>
            <button 
              onClick={() => setSelectedVideo(null)}
              className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-sm transition-all border border-slate-700"
            >
              Close Player ✕
            </button>
          </div>
          
          <div className="w-full rounded-xl overflow-hidden shadow-inner bg-black border border-slate-950">
            <VideoPlayer 
              src={`http://localhost:8080/api/v1/videos/${selectedVideo.videoId}/master.m3u8`} 
            />
          </div>
          
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-slate-400">Description</h4>
            <p className="text-slate-300 text-sm mt-1 leading-relaxed">{selectedVideo.description}</p>
            <div className="mt-3 flex items-center space-x-2 text-xs text-slate-500">
              <span>ID: <code className="bg-slate-950 px-2 py-0.5 rounded text-violet-300">{selectedVideo.videoId}</code></span>
              <span>•</span>
              <span>Format: <code className="bg-slate-950 px-2 py-0.5 rounded text-indigo-300">{selectedVideo.contentType || "application/x-mpegURL"}</code></span>
            </div>
          </div>
        </div>
      )}

      {/* Library Grid Loading/Error/List States */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Spinner size="xl" className="fill-violet-600" />
          <p className="text-slate-400 text-sm animate-pulse">Loading video vault...</p>
        </div>
      ) : error ? (
        <div className="text-center py-16 bg-red-950/20 border border-red-900/30 rounded-xl p-8 max-w-lg mx-auto">
          <p className="text-red-400 font-medium mb-3">{error}</p>
          <Button onClick={fetchVideos} size="sm" className="mx-auto bg-red-800 hover:bg-red-700 text-white rounded-lg">
            Retry Connection
          </Button>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/30 border border-slate-800 rounded-2xl max-w-xl mx-auto p-10">
          <div className="text-5xl mb-4">🎬</div>
          <h3 className="text-xl font-bold text-slate-200">No Videos Found</h3>
          <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
            Your media vault is empty. Click the button below to upload your first video and transcode it to HLS.
          </p>
          <Button onClick={() => onBackToHome()} className="mt-6 mx-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg">
            Go to Upload Video
          </Button>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-bold text-slate-300 mb-6 flex items-center">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-500 mr-2.5"></span>
            Available Streams ({videos.length})
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div 
                key={video.videoId}
                className="flex flex-col bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl p-5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/5 shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                {/* Simulated Thumbnail */}
                <div className="w-full aspect-video rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center relative overflow-hidden mb-4 group">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-all"></div>
                  <span className="text-4xl text-slate-700 group-hover:scale-110 transition-all duration-300">📽️</span>
                  <div className="absolute bottom-3 left-3 bg-violet-600/90 text-white text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded">
                    HLS Ready
                  </div>
                </div>

                <h4 className="text-lg font-bold text-slate-100 line-clamp-1">{video.title}</h4>
                <p className="text-slate-400 text-sm mt-2 flex-grow line-clamp-2 leading-relaxed">
                  {video.description || "No description provided."}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs text-slate-500 truncate max-w-[150px]">
                    ID: {video.videoId.slice(0, 8)}...
                  </span>
                  <Button 
                    onClick={() => {
                      setSelectedVideo(video);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    size="sm"
                    className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white transition-all rounded-lg"
                  >
                    Watch Now ▶
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default VideoLibrary;
