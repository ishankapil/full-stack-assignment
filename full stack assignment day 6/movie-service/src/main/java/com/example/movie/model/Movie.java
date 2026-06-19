package com.example.movie.model;

import java.io.Serializable;

public class Movie implements Serializable {
    private static final long serialVersionUID = 1L;
    private Long id;
    private String title;
    private String genre;
    private double price;
    private String description;

    public Movie() {}

    public Movie(Long id, String title, String genre, double price, String description) {
        this.id = id;
        this.title = title;
        this.genre = genre;
        this.price = price;
        this.description = description;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getGenre() {
        return genre;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
