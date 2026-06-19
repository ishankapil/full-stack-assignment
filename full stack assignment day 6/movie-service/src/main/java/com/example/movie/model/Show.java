package com.example.movie.model;

import java.io.Serializable;

public class Show implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Long movieId;
    private Long theatreId;
    private String showTime;
    private int totalSeats;
    private int availableSeats;

    public Show() {}

    public Show(Long id, Long movieId, Long theatreId, String showTime, int totalSeats, int availableSeats) {
        this.id = id;
        this.movieId = movieId;
        this.theatreId = theatreId;
        this.showTime = showTime;
        this.totalSeats = totalSeats;
        this.availableSeats = availableSeats;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public Long getTheatreId() {
        return theatreId;
    }

    public void setTheatreId(Long theatreId) {
        this.theatreId = theatreId;
    }

    public String getShowTime() {
        return showTime;
    }

    public void setShowTime(String showTime) {
        this.showTime = showTime;
    }

    public int getTotalSeats() {
        return totalSeats;
    }

    public void setTotalSeats(int totalSeats) {
        this.totalSeats = totalSeats;
    }

    public int getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(int availableSeats) {
        this.availableSeats = availableSeats;
    }
}
