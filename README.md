# Armaan Sethi: Independent ML Research Portfolio

Source repository for Armaan Sethi's personal research site, interactive labs, and visual media kit.

## Featured Research & Interactive Labs

- **ChessFM v2 / LoopChess (`/blog/chessfm/`):** Latent-recurrent 64-square chess transformers (`LoopChess-1M` at 0.93M params / 0.988 MiB quantized ONNX reaching 2,025 Elo zero-search and 3,058.86 Elo with MCTS-2048; `LoopChess-50M` beating `Dense-58M` by +136.7 Elo zero-search; `1/R` Loop-mUP depth stability out to `R = 128`).
- **Platonic Thought Grafting (`/blog/platonic-grafting/` & `/blog/platonic-grafting/lab.html`):** Zero-gradient Orthogonal Procrustes + SLERP activation transfer across architectures (+66.82 Elo from 58.2M dense to 0.93M looped, Pre-RMSNorm angular dilution decay law, and emergent 8.3x confidence self-gating).
- **Game Post-Training Lab (`/blog/game-posttrain-lab/`):** Pure-LLM post-training across 7.2B-9.2B open models, exact oracle verifiers, RL reward-hack detection and mitigation (60.3% to 1.5% edge-pawn spam), and 100% CoT sabotage flip audits.
- **Visual Storybook & Media Kit (`/blog/chessfm/media.html`):** Six 1080p MP4 / HD GIF / SVG animations with expandable proof drawers.
- **LoopChess WebGPU Lab (`/chess-fm/loopchess.html`):** Live 1-click in-browser WebGPU / WASM inference with the hosted 0.988 MiB `LoopChess-1M` ONNX bundle and interactive `R = 1..16` thinking-loop trajectories.

## Repository Structure

- `index.html` & `style.css`: Portfolio landing page and curated reading list (`_data/links.yml`).
- `blog/chessfm/`: ChessFM v2 research essay, interactive figures (`blog.js`), and Media Kit (`media.html`).
- `blog/platonic-grafting/`: Platonic Grafting write-up and interactive lab (`lab.html`).
- `blog/game-posttrain-lab/`: Post-training research essay.
- `assets/media/` & `assets/og/`: 1080p MP4s, HD GIFs, PNG poster frames, SVG fallbacks, and Open Graph cards.
- `sitemap.xml` & `robots.txt`: Static sitemap covering both this repository and `/chess-fm/` Pages routes.
