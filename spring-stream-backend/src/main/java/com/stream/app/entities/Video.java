package com.stream.app.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.relational.core.mapping.Table;
import org.springframework.data.domain.Persistable;
import lombok.*;

@Table("videos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Video implements Persistable<String> {

    @Id
    private String videoId;

    private String title;

    private String description;

    private String contentType;

    private String filePath;

    @Transient
    @Builder.Default
    private boolean isNewEntry = true;

    @Override
    public String getId() {
        return this.videoId;
    }

    @Override
    public boolean isNew() {
        return this.isNewEntry;
    }
}
