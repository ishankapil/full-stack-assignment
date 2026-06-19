package com.example.gateway.config;

import com.example.gateway.filter.JwtValidationFilterFactory;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder builder, JwtValidationFilterFactory filterFactory) {
        return builder.routes()
                // Public route for authentication
                .route("auth-service", r -> r.path("/auth/**")
                        .uri("http://localhost:8081"))
                
                // Protected route for movies catalog (uses JwtValidationFilter)
                .route("movie-service", r -> r.path("/movies/**")
                        .filters(f -> f.filter(filterFactory.apply(new JwtValidationFilterFactory.Config())))
                        .uri("http://localhost:8082"))

                // Protected route for theatres catalog
                .route("theatre-service", r -> r.path("/theatres/**")
                        .filters(f -> f.filter(filterFactory.apply(new JwtValidationFilterFactory.Config())))
                        .uri("http://localhost:8082"))

                // Protected route for shows catalog
                .route("show-service", r -> r.path("/shows/**")
                        .filters(f -> f.filter(filterFactory.apply(new JwtValidationFilterFactory.Config())))
                        .uri("http://localhost:8082"))
                
                // Protected route for bookings (uses JwtValidationFilter)
                .route("booking-service", r -> r.path("/booking/**")
                        .filters(f -> f.filter(filterFactory.apply(new JwtValidationFilterFactory.Config())))
                        .uri("http://localhost:8083"))
                
                .build();
    }
}
