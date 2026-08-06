import React, { useState } from "react";
import videoLogo from "../assets/video-posting.png";
import {
  Button,
  Card,
  Label,
  FileInput,
  TextInput,
  Textarea,
  Progress,
  Alert,
} from "flowbite-react";
import axios from "axios";
import toast from "react-hot-toast";

function VideoUpload({ onBackToHome }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [meta, setMeta] = useState({
    title: "",
    description: "",
  });
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  function handleFileChange(event) {
    console.log(event.target.files[0]);
    setSelectedFile(event.target.files[0]);
  }

  function formFieldChange(event) {
    setMeta({
      ...meta,
      [event.target.name]: event.target.value,
    });
  }

  function handleForm(formEvent) {
    formEvent.preventDefault();
    if (!selectedFile) {
      toast.error("Please select a video file first!");
      return;
    }
    if (!meta.title.trim()) {
      toast.error("Please enter a video title!");
      return;
    }
    saveVideoToServer(selectedFile, meta);
  }

  function resetForm() {
    setMeta({
      title: "",
      description: "",
    });
    setSelectedFile(null);
    setUploading(false);
  }

  // Submit file to server
  async function saveVideoToServer(video, videoMetaData) {
    setUploading(true);
    try {
      let formData = new FormData();
      formData.append("title", videoMetaData.title);
      formData.append("description", videoMetaData.description);
      formData.append("file", selectedFile);

      let response = await axios.post(
        `http://localhost:8080/api/v1/videos`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const progressPercentage = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(progressPercentage);
          },
        }
      );

      console.log(response);
      setProgress(0);
      setMessage("Video uploaded successfully! ID: " + response.data.videoId);
      setUploading(false);
      toast.success("Video uploaded and registered successfully !!");
      resetForm();
    } catch (error) {
      console.error(error);
      setMessage("Error in uploading video file. Please check database or server.");
      setUploading(false);
      toast.error("File not uploaded !!");
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 text-white">
      {/* Header Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-5 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            Upload Video Content
          </h2>
          <p className="text-slate-400 text-sm mt-1">Upload and publish your video to the streaming database</p>
        </div>
        <Button 
          onClick={onBackToHome}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg transition-all"
        >
          ← Back to Home
        </Button>
      </div>

      {/* Premium Glass Card */}
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl transition-all duration-300">
        <form noValidate className="flex flex-col space-y-6" onSubmit={handleForm}>
          
          {/* Title Input */}
          <div>
            <div className="mb-2 block">
              <Label htmlFor="title" value="Video Title" className="text-slate-300 font-semibold" />
            </div>
            <TextInput
              id="title"
              value={meta.title}
              onChange={formFieldChange}
              name="title"
              placeholder="Enter a descriptive title"
              required
              className="bg-slate-950/70 text-white rounded-lg focus:ring-violet-500 focus:border-violet-500 border-slate-800"
            />
          </div>

          {/* Description Input */}
          <div>
            <div className="mb-2 block">
              <Label htmlFor="comment" value="Video Description" className="text-slate-300 font-semibold" />
            </div>
            <Textarea
              value={meta.description}
              onChange={formFieldChange}
              name="description"
              id="comment"
              placeholder="Write a brief overview of the video..."
              required
              rows={4}
              className="bg-slate-950/70 text-white rounded-lg focus:ring-violet-500 focus:border-violet-500 border-slate-800"
            />
          </div>

          {/* File Selector */}
          <div className="p-6 bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-4 hover:border-violet-500/40 transition-all">
            <div className="shrink-0 flex items-center justify-center p-3 bg-violet-600/10 rounded-full border border-violet-500/20">
              <span className="text-3xl text-violet-400">📤</span>
            </div>
            
            <label className="block w-full text-center">
              <span className="text-sm font-semibold text-slate-300 block mb-2">Select your MP4/WebM video file</span>
              <input
                name="file"
                onChange={handleFileChange}
                type="file"
                accept="video/*"
                className="block mx-auto text-sm text-slate-400
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-violet-600/20 file:text-violet-300
                  hover:file:bg-violet-600/30 file:cursor-pointer
                "
              />
            </label>

            {selectedFile && (
              <div className="text-xs text-green-400 flex items-center space-x-1.5 bg-green-950/30 px-3 py-1 rounded-full border border-green-900/30">
                <span>Selected: <strong>{selectedFile.name}</strong></span>
                <span>({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
              </div>
            )}
          </div>

          {/* Progress Indication */}
          {uploading && (
            <div className="space-y-2">
              <Progress
                progress={progress}
                textLabel="Uploading and Transcoding Media..."
                size="lg"
                labelProgress
                labelText
                className="[&>div]:bg-gradient-to-r [&>div]:from-violet-600 [&>div]:to-indigo-600 bg-slate-800"
              />
              <p className="text-[10px] text-slate-500 text-center animate-pulse">
                Please do not close this page. Video is being split into HLS segments.
              </p>
            </div>
          )}

          {/* Alert Message Banner */}
          {message && (
            <Alert
              color={message.includes("successfully") ? "success" : "failure"}
              rounded
              withBorderAccent
              onDismiss={() => setMessage("")}
              className="bg-slate-900 border-slate-800"
            >
              <span className="font-semibold">{message.includes("successfully") ? "Success: " : "Error: "}</span>
              {message}
            </Alert>
          )}

          {/* Action button */}
          <div className="flex justify-center pt-2">
            <Button 
              disabled={uploading} 
              type="submit"
              className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold py-1 px-8 rounded-xl shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:pointer-events-none"
            >
              {uploading ? "Uploading..." : "Publish Video 🚀"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default VideoUpload;
