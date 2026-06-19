package com.example.booking.controller;

import com.example.booking.dto.BookingRequest;
import com.example.booking.dto.MovieDto;
import com.example.booking.model.Booking;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/booking")
@CrossOrigin(origins = "*")
public class BookingController {

    private final RestTemplate restTemplate;
    private final Map<String, Booking> bookingDatabase = new ConcurrentHashMap<>();
    
    // Movie service base URL
    private static final String MOVIE_SERVICE_URL = "http://localhost:8082/movies/";

    public BookingController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        if (request.getUsername() == null || request.getUsername().trim().isEmpty() ||
            request.getMovieId() == null || request.getSeats() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Username, movieId, and positive seats count are required"));
        }

        MovieDto movie;
        try {
            // Synchronous inter-service communication call to movie-service
            String url = MOVIE_SERVICE_URL + request.getMovieId();
            ResponseEntity<MovieDto> response = restTemplate.getForEntity(url, MovieDto.class);
            movie = response.getBody();
        } catch (HttpClientErrorException.NotFound e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found with ID: " + request.getMovieId()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to communicate with Movie Service: " + e.getMessage()));
        }

        if (movie == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie data is empty"));
        }

        // Calculate total price
        double totalPrice = movie.getPrice() * request.getSeats();
        String bookingId = "BK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Booking booking = new Booking(
                bookingId,
                request.getUsername(),
                request.getMovieId(),
                movie.getTitle(),
                request.getSeats(),
                totalPrice,
                "CONFIRMED"
        );

        bookingDatabase.put(bookingId, booking);

        return ResponseEntity.status(HttpStatus.CREATED).body(booking);
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<Booking>> getBookingsByUser(@PathVariable String username) {
        List<Booking> userBookings = bookingDatabase.values().stream()
                .filter(b -> b.getUsername().equalsIgnoreCase(username))
                .collect(Collectors.toList());
        return ResponseEntity.ok(userBookings);
    }
}
