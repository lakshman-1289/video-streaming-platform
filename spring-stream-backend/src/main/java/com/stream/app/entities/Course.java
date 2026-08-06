package com.stream.app.entities;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.util.ArrayList;
import java.util.List;

@Table("courses")
public class Course {

    @Id
    private  String id;

    private  String title;

//    private List<Video> list=new ArrayList<>();
}
