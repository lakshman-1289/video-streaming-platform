package com.stream.app.controllers;

import com.stream.app.AppConstants;
import com.stream.app.entities.Video;
import com.stream.app.playload.CustomMessage;
import com.stream.app.services.VideoService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.core.io.buffer.DataBufferFactory;
import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.core.io.buffer.DefaultDataBufferFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.io.IOException;
import java.nio.channels.AsynchronousFileChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/v1/videos")
@CrossOrigin("http://localhost:5173 ")
public class VideoController {

    private final VideoService videoService;

    @Value("${file.video.hsl}")
    private String HSL_DIR;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    // video upload endpoint (WebFlux FilePart)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Mono<ResponseEntity<Object>> create(
            @RequestPart("file") FilePart file,
            @RequestPart("title") String title,
            @RequestPart("description") String description) {

        Video video = new Video();
        video.setTitle(title);
        video.setDescription(description);
        video.setVideoId(UUID.randomUUID().toString());

        return videoService.save(video, file)
                .map(savedVideo -> ResponseEntity.status(HttpStatus.OK).body((Object) savedVideo))
                .onErrorResume(ex -> {
                    ex.printStackTrace();
                    return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                            .body((Object) CustomMessage.builder()
                                    .message("Video not uploaded: " + ex.getMessage())
                                    .success(false)
                                    .build()));
                });
    }

    // get all videos (Reactive Flux)
    @GetMapping
    public Flux<Video> getAll() {
        return videoService.getAll();
    }

    // Serve HLS Master Playlist .m3u8
    @GetMapping("/{videoId}/master.m3u8")
    public Mono<ResponseEntity<Resource>> serverMasterFile(@PathVariable String videoId) {
        Path path = Paths.get(HSL_DIR, videoId, "master.m3u8");
        if (!Files.exists(path)) {
            return Mono.just(new ResponseEntity<>(HttpStatus.NOT_FOUND));
        }

        Resource resource = new FileSystemResource(path);
        return Mono.just(ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "application/vnd.apple.mpegurl")
                .body(resource));
    }

    // Serve HLS Segment files .ts
    @GetMapping("/{videoId}/{segment}.ts")
    public Mono<ResponseEntity<Resource>> serveSegments(
            @PathVariable String videoId,
            @PathVariable String segment) {

        Path path = Paths.get(HSL_DIR, videoId, segment + ".ts");
        if (!Files.exists(path)) {
            return Mono.just(new ResponseEntity<>(HttpStatus.NOT_FOUND));
        }

        Resource resource = new FileSystemResource(path);
        return Mono.just(ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "video/mp2t")
                .body(resource));
    }
}
