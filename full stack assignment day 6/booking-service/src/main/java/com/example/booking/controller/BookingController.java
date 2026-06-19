package com.example.booking.controller;

import com.example.booking.dto.BookingRequest;
import com.example.booking.dto.MovieDto;
import com.example.booking.dto.ShowDto;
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
    
    // Movie & Show service base URLs
    private static final String MOVIE_SERVICE_URL = "http://localhost:8082/movies/";
    private static final String SHOW_SERVICE_URL = "http://localhost:8082/shows/";

    public BookingController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostMapping("/create")
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        if (request.getUsername() == null || request.getUsername().trim().isEmpty() ||
            request.getSeats() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Username and positive seats count are required"));
        }

        // Determine showId
        Long showId = request.getShowId();
        if (showId == null) {
            if (request.getMovieId() != null) {
                if (request.getMovieId() == 1L) showId = 201L;
                else if (request.getMovieId() == 2L) showId = 203L;
                else if (request.getMovieId() == 3L) showId = 204L;
                else showId = 201L;
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Either showId or movieId is required"));
            }
        }

        // 1. Fetch Show Details from Movie Service
        ShowDto show;
        try {
            String url = SHOW_SERVICE_URL + showId;
            show = restTemplate.getForObject(url, ShowDto.class);
        } catch (HttpClientErrorException.NotFound e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show not found with ID: " + showId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve show details: " + e.getMessage()));
        }

        if (show == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show data is empty"));
        }

        // 2. Fetch Movie Details to get the Price
        MovieDto movie;
        try {
            String url = MOVIE_SERVICE_URL + show.getMovieId();
            movie = restTemplate.getForObject(url, MovieDto.class);
        } catch (HttpClientErrorException.NotFound e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found with ID: " + show.getMovieId()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve movie details: " + e.getMessage()));
        }

        if (movie == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie data is empty"));
        }

        // 3. Deduct Seats via Show booking endpoint
        try {
            String url = SHOW_SERVICE_URL + showId + "/book?seats=" + request.getSeats();
            restTemplate.postForEntity(url, null, Map.class);
        } catch (HttpClientErrorException.BadRequest e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Failed to allocate seats: " + e.getResponseBodyAsString()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Seat deduction service failed: " + e.getMessage()));
        }

        // 4. Calculate total price and save booking
        double totalPrice = movie.getPrice() * request.getSeats();
        String bookingId = "BK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Booking booking = new Booking(
                bookingId,
                request.getUsername(),
                show.getMovieId(),
                movie.getTitle() + " (" + show.getShowTime() + ")",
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
