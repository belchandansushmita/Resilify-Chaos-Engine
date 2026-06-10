package com.example.resilify.service;

import com.example.resilify.constants.ApiRoutes;
import jakarta.annotation.PostConstruct;
import lombok.AllArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@AllArgsConstructor
@Service
public class TrafficSimulationService {

    private final RedisTemplate<String, String> redisTemplate;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ScheduledExecutorService schedular = Executors.newScheduledThreadPool(1);

    @PostConstruct
    public void init() {
        //background thread will check spike status in every 100ms
        schedular.scheduleAtFixedRate(this::checkAndGenerateTraffic, 0, 100, TimeUnit.MILLISECONDS);
    }

    private void checkAndGenerateTraffic() {
        String isSpikeActive = redisTemplate.opsForValue().get("sim:config:spike");
        if ("true".equals(isSpikeActive)) {
            //Virtual User triggering the request
            try {
                String url = "http://localhost:8080" + ApiRoutes.BASE_SIMULATOR + ApiRoutes.TAREGT_ENDPOINTS;
                restTemplate.getForObject(url,String.class);
            } catch (RestClientException e) {
                System.out.println("Network Failure Exception :: "+e.getMessage());
            }
        }
    }
}
