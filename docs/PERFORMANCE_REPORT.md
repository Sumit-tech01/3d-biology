# Local performance

Initial audit of 3b9b571 on local Vite preview, headless Chromium 156 with SwiftShader, 1440 × 900, fresh context, 4 vCPU, 32 GiB limit. One cold measurement to first visible label took 2094 ms with 2,093,829 resource transfer bytes and about 24.4 MB JS heap. The label is a rendering proxy. Readbacks generated GPU stall warnings. Baseline data totals 43,328,707 bytes. These figures do not measure public latency, hardware FPS or GPU memory.

One restored-checkout lab run reached the first label in 1,438 ms, with 2,241,601 transferred resource bytes and 19,475,097 reported JS heap bytes. No slide was requested before entering the microscope. The lab sequence reached 29,332,200 heap bytes and 9,605,297 transferred bytes. The full dataset now totals 61,674,788 bytes. Times vary between runs. These are smoke measurements, not a leak or FPS benchmark.

Final smoke pass on the production build recorded 1,013 ms to the first visible annotation, 2,241,965 transferred bytes and 17,328,164 reported heap bytes. The lab sequence ended with 39,358,861 reported heap bytes. Only the single-file preview embeds all arrays upfront. At 83,818,224 bytes it is best suited to desktop review. The dynamic site still has a 535 kB Three.js library chunk. Test constrained hardware and retained GPU memory before release.
