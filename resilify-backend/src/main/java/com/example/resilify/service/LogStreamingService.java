package com.example.resilify.service;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * To keep track of all the active browsers
 * and broadcast backend event to them whenever new event detects
 */

@Service
public class LogStreamingService {

    //Thread safe list to prevent crash if multiple users open the browser simultaneously
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter createConnection() {
        //30 min timeouts
        SseEmitter emitter = new SseEmitter(1800000L);
        this.emitters.add(emitter);

        //remove from list once connection is closed
        emitter.onCompletion(() -> this.emitters.remove(emitter));
        emitter.onTimeout(() -> this.emitters.remove(emitter));
        emitter.onError((e) -> this.emitters.remove(emitter));
        return emitter;
    }

    public void broadcastLog(String message) {
        for (SseEmitter emitter : emitters) {
            try {
                    emitter.send(SseEmitter.event().name("log-event").data(message));
            } catch (IOException e) {
                //remove emitter if client has closed the browser
                emitters.remove(emitter);
            }
        }
    }
    public void broadcastMetrics(long successCount, long failureCount)
    {
        for(SseEmitter emitter:emitters)
        {
            try{
                String jsonMetrics = String.format("{\"success\":%d,\"failure\":%d}", successCount,failureCount);
                emitter.send(SseEmitter.event().name("metrics-event").data(jsonMetrics));

            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }
    }
}
