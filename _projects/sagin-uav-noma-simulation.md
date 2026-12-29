---
title: "SAGIN-UAV-NOMA-Simulation"
category: MATLAB
description: "How well can UAV relays keep two ground users connected to a satellite on the same channel? This project derives the outage probability and checks it by simulation."
github_link: https://github.com/Nmq2006/SAGIN-UAV-NOMA-Simulation
---
A satellite serves a near user and a far user at the same time with NOMA. The signal goes through the best of N decode-and-forward UAV relays, over Rayleigh fading channels. The project gives closed-form and high-SNR expressions for the outage probability of each user, and compares them with Monte Carlo simulation in seven MATLAB scenarios.

<figure>
{% include plot-uav-noma.html %}
<figcaption>Outage probability of the near user, on a log scale. Lower is better. Four UAVs, plotted from the closed-form expressions in the repository.</figcaption>
</figure>

## Results

- **UAV relays make the largest difference.** At 30 dB, the near user's outage probability falls from 0.34 on the direct link to 0.008 with four UAVs.
- **NOMA helps the near user at almost no cost to the far user.** At 30 dB, the near user gets 0.008 with NOMA and 0.032 with OMA. The far user stays near 0.004 with both.
- **More UAVs help, up to a point.** At 25 dB, going from one UAV to eight cuts the near user's outage from 0.48 to 0.025. At high SNR the link from the UAV to the user becomes the limit, and extra UAVs change little.
