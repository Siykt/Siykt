<div align="center">

# Saint Ridge

**Quantitative strategies · Embodied intelligence**

<sub>Turning messy, high-volume real-world signal into decisions that survive out of sample</sub>

</div>

---

<div align="center"> <img height="165" alt="GitHub stats" src="https://stats.siykt.me/api?username=Siykt&include_all_commits=true&hide_border=true" /> <img height="165" alt="Top languages" src="https://stats.siykt.me/api/top-langs/?username=Siykt&layout=compact&count_private=true&hide=html,css,less,scss&hide_border=true" /> </div> <div align="center"> <img alt="Visits" src="https://count.getloli.com/@Siykt?name=Saint+Ridge&theme=rule34&padding=7&offset=0&align=top&scale=1&pixelated=1&darkmode=auto" /> </div>

## Focus

Two problems that look unrelated but share one shape: the model is rarely the bottleneck — the data, and the discipline around it, is what decides whether anything holds up.

### Quantitative strategies

Research and trading infrastructure for **prediction markets** and **weather / temperature markets**.

**Market data.** Tick-level collection and normalization across linked markets; order book, trade and fill reconstruction. Resolution rules and fee schedules are captured next to prices, so a backtest cannot silently cheat on settlement or costs.

**Strategy research.** Executable-arbitrage scanning across correlated contracts. Regime-transition analysis to see where a strategy's assumptions break. Inventory-signature and fee/rebate pairing to separate genuine edge from subsidy. Residual-PnL attribution to surface what the model is not explaining — usually the part that matters.

**Validation.** Replay-based fitting (spec versus strategy), held-out behavioral evaluation, and live-cycle evidence collection. A strategy has to survive data it has never seen before it is allowed size.

**Execution.** Latency-aware order placement, taker-trigger probing and coverage sweeps, continuous position monitoring, and explicit risk gates.

### Embodied intelligence

Data is the bottleneck in robot learning, not the architecture. I work across the pipeline that feeds it.

**Collection.** Teleoperation, including browser-based and crowdsourced setups; handheld and mobile IMU capture; human–object interaction reconstruction.

**Video reconstruction.** Recovering scene geometry, camera motion and object interaction from video, then rebuilding it as simulation-ready assets and trajectories.

**Alignment.** Multimodal spatiotemporal alignment, camera intrinsics, visual–inertial odometry and SLAM — making heterogeneous streams agree on where and when.

**Simulation.** MuJoCo and Isaac Lab are the two simulators I work in — scene and asset construction, contact and actuation modelling, and synthetic episode generation.

**Representation.** Episode and trajectory design, 3D spatial representations, cross-embodiment latent actions, standardized episode formats.

**Evaluation.** VLA model evaluation, data-quality rubrics, sim-to-real transfer, and world-model planning evaluation.

## Engineering

The systems underneath both directions, built end to end in TypeScript and Python:

- **Real-time data systems** — high-frequency ingestion, streaming processing, and reproducible experiment harnesses.
- **Data platforms & pipelines** — collection → processing → export; multi-region streaming workers and asynchronous job queues.
- **Telegram ecosystem & Mini Apps** — multi-bot clusters on shared runtimes, wallet and payment flows, admin consoles, i18n.
- **Device automation** — real-device RPA and mobile data acquisition.

## Toolbox

![TypeScript](https://img.shields.io/badge/-TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=fff)
![Node.js](https://img.shields.io/badge/-Node.js-3c873a?style=for-the-badge&logo=node.js&logoColor=fff)
![Python](https://img.shields.io/badge/-Python-3776ab?style=for-the-badge&logo=python&logoColor=fff)
![MuJoCo](https://img.shields.io/badge/-MuJoCo-1f6feb?style=for-the-badge)
![Isaac Lab](https://img.shields.io/badge/-Isaac_Lab-76b900?style=for-the-badge&logo=nvidia&logoColor=fff)
![FastAPI](https://img.shields.io/badge/-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=fff)
![Prisma](https://img.shields.io/badge/-Prisma-2d3748?style=for-the-badge&logo=prisma&logoColor=fff)
![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=fff)
![Vue](https://img.shields.io/badge/-Vue.js-42b883?style=for-the-badge&logo=vue.js&logoColor=fff)
![React](https://img.shields.io/badge/-React-2c3e50?style=for-the-badge&logo=React)
![Cloudflare](https://img.shields.io/badge/-Cloudflare_Workers-f38020?style=for-the-badge&logo=cloudflare&logoColor=fff)
![Docker](https://img.shields.io/badge/-Docker-2496ed?style=for-the-badge&logo=docker&logoColor=fff)
![Linux](https://img.shields.io/badge/-Linux-fcc624?style=for-the-badge&logo=linux&logoColor=000)
