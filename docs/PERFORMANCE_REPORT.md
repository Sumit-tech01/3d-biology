# Local performance

Initial audit of 3b9b571 on local Vite preview, headless Chromium 156 with SwiftShader, 1440 × 900, fresh context, 4 vCPU, 32 GiB limit. One cold measurement to first visible label took 2094 ms with 2,093,829 resource transfer bytes and about 24.4 MB JS heap. The label is a rendering proxy. Readbacks generated GPU stall warnings. Baseline data totals 43,328,707 bytes. These figures do not measure public latency, hardware FPS or GPU memory.

One restored-checkout lab run reached the first label in 1,438 ms, with 2,241,601 transferred resource bytes and 19,475,097 reported JS heap bytes. No slide was requested before entering the microscope. The lab sequence reached 29,332,200 heap bytes and 9,605,297 transferred bytes. The full dataset now totals 61,674,788 bytes. Times vary between runs. These are smoke measurements, not a leak or FPS benchmark.
