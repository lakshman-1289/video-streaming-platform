package com.stream.app.services;


import com.stream.app.entities.Video;
import org.springframework.http.codec.multipart.FilePart;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface VideoService {

    // save video
    Mono<Video> save(Video video, FilePart file);

    // get video by id
    Mono<Video> get(String videoId);

    // get video by title
    Mono<Video> getByTitle(String title);

    Flux<Video> getAll();

    // video processing
    Mono<String> processVideo(String videoId);
}
