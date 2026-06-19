package com.example.movie.model;

import java.io.Serializable;

public class Theatre implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private String name;
    private String location;
    private int totalSeats;

    public Theatre() {}

    public Theatre(Long id, String name, String location, int totalSeats) {
        this.id = id;
        this.name = name;
        this.location = location;
        this.totalSeats = totalSeats;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public int getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(int totalSeats) {
        this.totalSeats = totalSeats;
    }
}
