package com.stream.app.repositories;

import com.stream.app.entities.Video;
import org.springframework.data.r2dbc.repository.R2dbcRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
public interface VideoRepository extends R2dbcRepository<Video, String> {
    Mono<Video> findByTitle(String title);
}
