import { useState } from "react";
import "./App.css";
import VideoUpload from "./components/VideoUpload";
import VideoLibrary from "./components/VideoLibrary";
import { Toaster } from "react-hot-toast";

function App() {
  const [activePage, setActivePage] = useState("home"); // "home", "upload", "playback"

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      
      {/* Sleek Gradient Background wrapper */}
      <div className="min-h-screen bg-slate-950 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex flex-col font-sans">
        
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-900">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div 
              onClick={() => setActivePage("home")}
              className="flex items-center space-x-2.5 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-violet-500/20">
                S
              </div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                StreamX
              </span>
            </div>
            
            <nav className="flex items-center space-x-6">
              <button 
                onClick={() => setActivePage("home")}
                className={`text-sm font-semibold transition-all ${
                  activePage === "home" ? "text-violet-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Home
              </button>
              <button 
                onClick={() => setActivePage("upload")}
                className={`text-sm font-semibold transition-all ${
                  activePage === "upload" ? "text-violet-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Upload Video
              </button>
              <button 
                onClick={() => setActivePage("playback")}
                className={`text-sm font-semibold transition-all ${
                  activePage === "playback" ? "text-violet-400" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Video Library
              </button>
            </nav>
          </div>
        </header>

        {/* Dynamic Page Views */}
        <main className="flex-grow flex items-center justify-center py-10">
          {activePage === "home" && (
            <div className="max-w-5xl w-full px-6 text-center space-y-12">
              
              {/* Hero Banner Section */}
              <div className="space-y-4">
                <span className="inline-block bg-violet-600/10 text-violet-400 border border-violet-500/20 text-xs uppercase font-extrabold tracking-widest px-3 py-1 rounded-full shadow-inner">
                  Reactive Media Stream
                </span>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
                  High-Fidelity HLS Streaming
                </h1>
                <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
                  Publish, transcode, and play high-performance HLS adaptive video streams with modern reactive database queries.
                </p>
              </div>

              {/* Portal Option Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                
                {/* Upload Card */}
                <div 
                  onClick={() => setActivePage("upload")}
                  className="group relative bg-slate-900/40 backdrop-blur-md border border-slate-800/80 hover:border-violet-500/50 hover:shadow-violet-500/5 rounded-3xl p-8 flex flex-col text-left cursor-pointer transition-all duration-300 transform hover:-translate-y-1 shadow-2xl"
                >
                  <div className="w-12 h-12 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-2xl text-violet-400 mb-6 group-hover:bg-violet-600/20 transition-all duration-300">
                    📤
                  </div>
                  <h3 className="text-2xl font-bold text-slate-100 group-hover:text-violet-400 transition-colors duration-300">
                    Upload Video
                  </h3>
                  <p className="text-slate-400 text-sm mt-3 leading-relaxed flex-grow">
                    Publish your media assets. Automatically transcode them on your backend into 10-second HLS playlist segments (.ts) for bufferless playback.
                  </p>
                  <div className="mt-8 flex items-center text-sm font-semibold text-violet-400 group-hover:text-violet-300">
                    Go to Upload Form <span className="ml-1 transition-transform group-hover:translate-x-1.5">→</span>
                  </div>
                </div>

                {/* Library/Playback Card */}
                <div 
                  onClick={() => setActivePage("playback")}
                  className="group relative bg-slate-900/40 backdrop-blur-md border border-slate-800/80 hover:border-indigo-500/50 hover:shadow-indigo-500/5 rounded-3xl p-8 flex flex-col text-left cursor-pointer transition-all duration-300 transform hover:-translate-y-1 shadow-2xl"
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-2xl text-indigo-400 mb-6 group-hover:bg-indigo-600/20 transition-all duration-300">
                    🎬
                  </div>
                  <h3 className="text-2xl font-bold text-slate-100 group-hover:text-indigo-400 transition-colors duration-300">
                    Video Library
                  </h3>
                  <p className="text-slate-400 text-sm mt-3 leading-relaxed flex-grow">
                    Explore your catalog of uploaded HLS video assets. Open the integrated player to watch, stream, and seek through video chunks seamlessly.
                  </p>
                  <div className="mt-8 flex items-center text-sm font-semibold text-indigo-400 group-hover:text-indigo-300">
                    Browse Playlists <span className="ml-1 transition-transform group-hover:translate-x-1.5">→</span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {activePage === "upload" && (
            <VideoUpload onBackToHome={() => setActivePage("home")} />
          )}

          {activePage === "playback" && (
            <VideoLibrary onBackToHome={() => setActivePage("home")} />
          )}
        </main>

        {/* Footer */}
        <footer className="py-6 border-t border-slate-900 bg-slate-950/40 text-center text-xs text-slate-600">
          StreamX Media Engine © 2026. Non-blocking Reactive Streaming Stack.
        </footer>

      </div>
    </>
  );
}

export default App;
