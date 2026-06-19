package com.example.booking.dto;

public class BookingRequest {
    private String username;
    private Long movieId;
    private Long showId;
    private int seats;

    public BookingRequest() {}

    public BookingRequest(String username, Long movieId, Long showId, int seats) {
        this.username = username;
        this.movieId = movieId;
        this.showId = showId;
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

    public Long getShowId() {
        return showId;
    }

    public void setShowId(Long showId) {
        this.showId = showId;
    }

    public int getSeats() {
        return seats;
    }

    public void setSeats(int seats) {
        this.seats = seats;
    }
}
