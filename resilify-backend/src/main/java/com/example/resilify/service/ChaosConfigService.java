package com.example.resilify.service;

import com.example.resilify.model.ChaosConfig;
import lombok.AllArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class ChaosConfigService {

    private final RedisTemplate<String, String> redisTemplate;

    public void updateConfig(ChaosConfig config)
    {
        redisTemplate.opsForValue().set("sim:config:latency", String.valueOf(config.isLatencyActive()));
        redisTemplate.opsForValue().set("sim:config:crash", String.valueOf(config.isCrashActive()));
        redisTemplate.opsForValue().set("sim:config:spike", String.valueOf(config.isSpikeActive()));
    }
    public String getConfigValue(String key)
    {
        return redisTemplate.opsForValue().get("sim:config:"+key);
    }
}
