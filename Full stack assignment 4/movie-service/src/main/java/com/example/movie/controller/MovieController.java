package com.example.movie.controller;

import com.example.movie.model.Movie;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/movies")
@CrossOrigin(origins = "*")
public class MovieController {

    private final Map<Long, Movie> movieDatabase = new ConcurrentHashMap<>();

    public MovieController() {
        // Pre-populate movies
        movieDatabase.put(1L, new Movie(1L, "Inception", "Sci-Fi / Action", 12.50, "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea."));
        movieDatabase.put(2L, new Movie(2L, "Interstellar", "Sci-Fi / Drama", 15.00, "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival."));
        movieDatabase.put(3L, new Movie(3L, "The Dark Knight", "Action / Crime", 10.00, "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests."));
        movieDatabase.put(4L, new Movie(4L, "Avatar: The Way of Water", "Sci-Fi / Adventure", 14.00, "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started."));
    }

    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        return ResponseEntity.ok(new ArrayList<>(movieDatabase.values()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getMovieById(@PathVariable Long id) {
        Movie movie = movieDatabase.get(id);
        if (movie == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found with ID: " + id));
        }
        return ResponseEntity.ok(movie);
    }
}
