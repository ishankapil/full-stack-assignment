package com.example.movie.controller;

import com.example.movie.model.Theatre;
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

@RestController
@RequestMapping("/theatres")
@CrossOrigin(origins = "*")
public class TheatreController {

    private static final Logger logger = LoggerFactory.getLogger(TheatreController.class);
    private final Map<Long, Theatre> theatreDatabase = new ConcurrentHashMap<>();

    public TheatreController() {
        theatreDatabase.put(101L, new Theatre(101L, "IMAX Regal", "Downtown", 100));
        theatreDatabase.put(102L, new Theatre(102L, "AMC Empire", "Times Square", 120));
        theatreDatabase.put(103L, new Theatre(103L, "Cinemark", "Silicon Valley", 150));
    }

    private void simulateDbLatency() {
        try {
            Thread.sleep(500); // 500ms database query latency simulation
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    @GetMapping
    @Cacheable(value = "theatres")
    public ResponseEntity<List<Theatre>> getAllTheatres() {
        logger.info("Fetching all theatres from database (simulated latency)...");
        simulateDbLatency();
        return ResponseEntity.ok(new ArrayList<>(theatreDatabase.values()));
    }

    @GetMapping("/{id}")
    @Cacheable(value = "theatre", key = "#id")
    public ResponseEntity<?> getTheatreById(@PathVariable Long id) {
        logger.info("Fetching theatre with ID {} from database (simulated latency)...", id);
        simulateDbLatency();
        Theatre theatre = theatreDatabase.get(id);
        if (theatre == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Theatre not found with ID: " + id));
        }
        return ResponseEntity.ok(theatre);
    }

    @PutMapping("/{id}")
    @Caching(evict = {
        @CacheEvict(value = "theatres", allEntries = true),
        @CacheEvict(value = "theatre", key = "#id")
    })
    public ResponseEntity<?> updateTheatre(@PathVariable Long id, @RequestBody Theatre theatreDetails) {
        logger.info("Updating theatre with ID {} and evicting related caches...", id);
        Theatre theatre = theatreDatabase.get(id);
        if (theatre == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Theatre not found with ID: " + id));
        }
        theatre.setName(theatreDetails.getName());
        theatre.setLocation(theatreDetails.getLocation());
        theatre.setTotalSeats(theatreDetails.getTotalSeats());
        
        theatreDatabase.put(id, theatre);
        return ResponseEntity.ok(theatre);
    }
}
