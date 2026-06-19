package com.example.booking.dto;

public class BookingRequest {
    private String username;
    private Long movieId;
    private int seats;

    public BookingRequest() {}

    public BookingRequest(String username, Long movieId, int seats) {
        this.username = username;
        this.movieId = movieId;
        this.seats = seats;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public int getSeats() {
        return seats;
    }

    public void setSeats(int seats) {
        this.seats = seats;
    }
}
