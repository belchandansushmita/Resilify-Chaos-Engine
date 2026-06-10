package com.example.resilify.model;

import lombok.Data;

@Data
public class ChaosConfig {

    private boolean latencyActive;
    private boolean crashActive;
    private boolean spikeActive;
}
