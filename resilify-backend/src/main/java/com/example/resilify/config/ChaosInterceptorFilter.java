package com.example.resilify.config;

import com.example.resilify.constants.ApiRoutes;
import com.example.resilify.service.ChaosConfigService;
import com.example.resilify.service.LogStreamingService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.atomic.AtomicLong;

/**
 *  this will capture the incoming req from dashboard and
 *  check it in redis whether chaos is ordered or not.
 */
@Component
@AllArgsConstructor
public class ChaosInterceptorFilter extends OncePerRequestFilter {

    private final ChaosConfigService configService;
    private final LogStreamingService logStreamingService;
    private static final java.util.concurrent.atomic.AtomicLong totalSuccess = new AtomicLong(0);
    private static final java.util.concurrent.atomic.AtomicLong totalFailure = new AtomicLong(0);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        if(request.getRequestURI().contains(ApiRoutes.TAREGT_ENDPOINTS))
        {
            long startTime = System.currentTimeMillis();

            //check for crash simulation
            if("true".equals(configService.getConfigValue("crash")))
            {
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR); //500 Error
                response.getWriter().write("[CHAOS ENGINE] Simulated Server Crash Happened!");
                logStreamingService.broadcastLog("[BLOCKED] HTTP 500-simulated Server Crash Injector Triggered");

                long failCount = totalFailure.incrementAndGet();
                logStreamingService.broadcastLog("[BLOCKED] HTTP 500 - Simulated Server Crash Injector Triggered");
                logStreamingService.broadcastMetrics(totalSuccess.get(),failCount); //broadcast updated metrics
                return; //blocked the request to proceed further;
            }

            boolean latencyApplied  =false;
            //check for latency simulation
            if("true".equals(configService.getConfigValue("latency")))
            {
                try{
                    Thread.sleep(500); //500ms deliberate delay
                    latencyApplied = true;
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }

            filterChain.doFilter(request, response);
            long duration = System.currentTimeMillis() - startTime;
            long succCount = totalSuccess.incrementAndGet();

            String logMsg = String.format("[OK] HTTP 200 - Request Processed in %dms %s",
                    duration, (latencyApplied ? "(500ms Delay Injected)" : ""));

            //live broadcast success log
            logStreamingService.broadcastLog(logMsg);
            logStreamingService.broadcastMetrics(succCount,totalFailure.get());
            return;
        }

        filterChain.doFilter(request, response); //all ok proceed now

    }

}
