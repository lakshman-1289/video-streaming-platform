package com.stream.app.services.impl;

import com.stream.app.entities.Video;
import com.stream.app.repositories.VideoRepository;
import com.stream.app.services.VideoService;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class VideoServiceImpl implements VideoService {

    @Value("${files.video}")
    String DIR;

    @Value("${file.video.hsl}")
    String HSL_DIR;

    private final VideoRepository videoRepository;

    public VideoServiceImpl(VideoRepository videoRepository) {
        this.videoRepository = videoRepository;
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(Paths.get(HSL_DIR));
            Files.createDirectories(Paths.get(DIR));
            System.out.println("Folders verified/created successfully.");
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize directories", e);
        }
    }

    @Override
    public Mono<Video> save(Video video, FilePart file) {
        try {
            String filename = file.filename();
            String cleanFileName = StringUtils.cleanPath(filename);
            Path path = Paths.get(DIR, cleanFileName);

            // Copy file to disk reactively and then update DB metadata
            return file.transferTo(path)
                    .then(Mono.defer(() -> {
                        String contentType = file.headers().getContentType() != null 
                                ? file.headers().getContentType().toString() 
                                : "application/octet-stream";
                        video.setContentType(contentType);
                        video.setFilePath(path.toString());
                        return videoRepository.save(video);
                    }))
                    .map(savedVideo -> {
                        // Fire and forget transcoding in the background asynchronously
                        processVideo(savedVideo.getVideoId())
                                .subscribeOn(Schedulers.boundedElastic())
                                .subscribe(
                                        successId -> System.out.println("HLS transcoding completed in background for: " + successId),
                                        err -> System.err.println("Background HLS transcoding failed: " + err.getMessage())
                                );
                        return savedVideo;
                    });
        } catch (Exception e) {
            return Mono.error(new RuntimeException("Error in processing video upload", e));
        }
    }

    @Override
    public Mono<Video> get(String videoId) {
        return videoRepository.findById(videoId)
                .switchIfEmpty(Mono.error(new RuntimeException("video not found")));
    }

    @Override
    public Mono<Video> getByTitle(String title) {
        return videoRepository.findByTitle(title);
    }

    @Override
    public Flux<Video> getAll() {
        return videoRepository.findAll();
    }

    @Override
    public Mono<String> processVideo(String videoId) {
        return this.get(videoId)
                .flatMap(video -> Mono.fromCallable(() -> {
                    String filePath = video.getFilePath();
                    Path videoPath = Paths.get(filePath);
                    Path outputPath = Paths.get(HSL_DIR, videoId);

                    Files.createDirectories(outputPath);

                    // FFmpeg command
                    String ffmpegCmd = String.format(
                            "ffmpeg -i \"%s\" -c:v libx264 -c:a aac -strict -2 -f hls -hls_time 10 -hls_list_size 0 -hls_segment_filename \"%s/segment_%%3d.ts\" \"%s/master.m3u8\"",
                            videoPath.toAbsolutePath(), outputPath.toAbsolutePath(), outputPath.toAbsolutePath()
                    );

                    System.out.println("Running command: " + ffmpegCmd);

                    // Check OS and launch appropriate process builder
                    String os = System.getProperty("os.name").toLowerCase();
                    ProcessBuilder processBuilder;
                    if (os.contains("win")) {
                        processBuilder = new ProcessBuilder("cmd.exe", "/c", ffmpegCmd);
                    } else {
                        processBuilder = new ProcessBuilder("/bin/bash", "-c", ffmpegCmd);
                    }

                    processBuilder.inheritIO();
                    Process process = processBuilder.start();
                    int exit = process.waitFor();
                    if (exit != 0) {
                        throw new RuntimeException("video processing failed with exit code: " + exit);
                    }

                    return videoId;
                }).subscribeOn(Schedulers.boundedElastic()));
    }
}
