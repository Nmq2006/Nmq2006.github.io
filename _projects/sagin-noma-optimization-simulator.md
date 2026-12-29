---
title: "SAGIN-NOMA-Optimization-Simulator"
category: MATLAB
description: "Where should a UAV relay fly, and how should it split its power, to keep two ground users connected? This project compares optimization with reinforcement learning."
github_link: https://github.com/Nmq2006/SAGIN-NOMA-Optimization-Simulator
---
UAV relays carry a satellite's signal to two ground users with NOMA, over Rician fading channels. The flight lasts 20 seconds, split into ten time slots. Alternating optimization (AO) plans the path and the power split for the whole flight in advance. A deep reinforcement learning agent (DRL, using DDPG) learns to choose both in each slot. A MATLAB app shows the path, the convergence and the outage probability.

<figure>
{% include plot-noma-optimization.html %}
<figcaption>Average system outage probability, on a log scale. Lower is better. "Path only" and "power only" take one choice from DRL and keep the other fixed. Computed from the trained policy and AO results saved in the repository.</figcaption>
</figure>

## Results

- **Both methods cut outage by more than half.** At 20 dB, the average falls from 0.048 with a straight path and fixed power to 0.021 with AO and 0.020 with DRL.
- **The path matters more than the power split.** At 20 dB, optimizing only the path gives about 0.025, and optimizing only the power gives about 0.040.
- **DRL is fast enough to run in flight.** On a laptop, it takes less than 2 ms per slot, while AO needs about 1.9 s to plan the whole flight.
- **DRL depends on its training range.** The agent was trained at 20 dB, and AO does better at 18 dB and below.
