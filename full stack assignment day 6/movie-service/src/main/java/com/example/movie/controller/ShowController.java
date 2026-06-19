package com.example.movie.controller;

import com.example.movie.model.Show;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/shows")
@CrossOrigin(origins = "*")
public class ShowController {

    private static final Logger logger = LoggerFactory.getLogger(ShowController.class);
    private final Map<Long, Show> showDatabase = new ConcurrentHashMap<>();

    public ShowController() {
        // Pre-populate shows
        showDatabase.put(201L, new Show(201L, 1L, 101L, "14:00 (IMAX)", 100, 100));
        showDatabase.put(202L, new Show(202L, 1L, 102L, "18:00 (Standard)", 120, 120));
        showDatabase.put(203L, new Show(203L, 2L, 101L, "16:30 (IMAX)", 80, 80));
        showDatabase.put(204L, new Show(204L, 3L, 103L, "20:00 (Dolby Atmos)", 150, 150));
    }

    private void simulateDbLatency() {
        try {
            Thread.sleep(500); // 500ms database query latency simulation
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    @GetMapping
    @Cacheable(value = "shows")
    public ResponseEntity<List<Show>> getAllShows(@RequestParam(required = false) Long movieId) {
        logger.info("Fetching shows from database (simulated latency)...");
        simulateDbLatency();
        if (movieId != null) {
            return ResponseEntity.ok(showDatabase.values().stream()
                    .filter(s -> s.getMovieId().equals(movieId))
                    .collect(Collectors.toList()));
        }
        return ResponseEntity.ok(new ArrayList<>(showDatabase.values()));
    }

    @GetMapping("/{id}")
    @Cacheable(value = "show", key = "#id")
    public ResponseEntity<?> getShowById(@PathVariable Long id) {
        logger.info("Fetching show with ID {} from database (simulated latency)...", id);
        simulateDbLatency();
        Show show = showDatabase.get(id);
        if (show == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show not found with ID: " + id));
        }
        return ResponseEntity.ok(show);
    }

    @GetMapping("/{id}/availability")
    @Cacheable(value = "showAvailability", key = "#id")
    public ResponseEntity<?> getShowAvailability(@PathVariable Long id) {
        logger.info("Fetching seat availability for show ID {} from database (simulated latency)...", id);
        simulateDbLatency();
        Show show = showDatabase.get(id);
        if (show == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show not found with ID: " + id));
        }
        return ResponseEntity.ok(Map.of(
                "showId", show.getId(),
                "totalSeats", show.getTotalSeats(),
                "availableSeats", show.getAvailableSeats()
        ));
    }

    @PutMapping("/{id}")
    @Caching(evict = {
        @CacheEvict(value = "shows", allEntries = true),
        @CacheEvict(value = "show", key = "#id"),
        @CacheEvict(value = "showAvailability", key = "#id")
    })
    public ResponseEntity<?> updateShow(@PathVariable Long id, @RequestBody Show showDetails) {
        logger.info("Updating show with ID {} and evicting related caches...", id);
        Show show = showDatabase.get(id);
        if (show == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show not found with ID: " + id));
        }
        show.setMovieId(showDetails.getMovieId());
        show.setTheatreId(showDetails.getTheatreId());
        show.setShowTime(showDetails.getShowTime());
        show.setTotalSeats(showDetails.getTotalSeats());
        show.setAvailableSeats(showDetails.getAvailableSeats());
        
        showDatabase.put(id, show);
        return ResponseEntity.ok(show);
    }

    @PostMapping("/{id}/book")
    @Caching(evict = {
        @CacheEvict(value = "shows", allEntries = true),
        @CacheEvict(value = "show", key = "#id"),
        @CacheEvict(value = "showAvailability", key = "#id")
    })
    public ResponseEntity<?> bookSeats(@PathVariable Long id, @RequestParam int seats) {
        logger.info("Booking {} seats for show ID {} and evicting caches...", seats, id);
        Show show = showDatabase.get(id);
        if (show == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Show not found with ID: " + id));
        }
        if (show.getAvailableSeats() < seats) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", "Not enough seats available. Requested: " + seats + ", Available: " + show.getAvailableSeats()));
        }
        show.setAvailableSeats(show.getAvailableSeats() - seats);
        showDatabase.put(id, show);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "showId", show.getId(),
                "bookedSeats", seats,
                "remainingSeats", show.getAvailableSeats()
        ));
    }
}
