package com.example.resilify.controller;

import com.example.resilify.constants.ApiRoutes;
import com.example.resilify.model.ChaosConfig;
import com.example.resilify.service.ChaosConfigService;
import com.example.resilify.service.LogStreamingService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@AllArgsConstructor
@RequestMapping(ApiRoutes.BASE_SIMULATOR)
public class SimulatorController {

    private final ChaosConfigService configService;
    private final LogStreamingService logStreamingService;

    @PostMapping(ApiRoutes.UPDATE_CONFIG)
    public ResponseEntity<String> updateSimulationConfig(@RequestBody ChaosConfig config)
    {
        configService.updateConfig(config);
        return ResponseEntity.ok("Simulation state updated in Redia Successfully!");
    }

    @GetMapping(ApiRoutes.TAREGT_ENDPOINTS)
    public ResponseEntity<String> getTargetData()
    {
        return ResponseEntity.ok("[SUCCESS] Data processed cleanly by backend.");
    }

    @GetMapping(value = ApiRoutes.STREAM_LOGS, produces = "text/event-stream")
    //produce denote that the API will run until the page is open
    public SseEmitter streamServerLogs()
    {
        return logStreamingService.createConnection();
    }
}
