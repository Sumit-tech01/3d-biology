# Local performance

Initial audit of 3b9b571 on local Vite preview, headless Chromium 156 with SwiftShader, 1440 × 900, fresh context, 4 vCPU, 32 GiB limit. One cold measurement to first visible label took 2094 ms with 2,093,829 resource transfer bytes and about 24.4 MB JS heap. The label is a rendering proxy. Readbacks generated GPU stall warnings. Baseline data totals 43,328,707 bytes. These figures do not measure public latency, hardware FPS or GPU memory.
