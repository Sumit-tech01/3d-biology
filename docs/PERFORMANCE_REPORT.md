# Local performance

Initial audit of 3b9b571 on local Vite preview, headless Chromium 156 with SwiftShader, 1440 × 900, fresh context, 4 vCPU, 32 GiB limit. One cold measurement to first visible label took 2094 ms with 2,093,829 resource transfer bytes and about 24.4 MB JS heap. The label is a rendering proxy. Readbacks generated GPU stall warnings. Baseline data totals 43,328,707 bytes. These figures do not measure public latency, hardware FPS or GPU memory.

One restored-checkout lab run reached the first label in 1,438 ms, with 2,241,601 transferred resource bytes and 19,475,097 reported JS heap bytes. No slide was requested before entering the microscope. The lab sequence reached 29,332,200 heap bytes and 9,605,297 transferred bytes. The full dataset now totals 61,674,788 bytes. Times vary between runs. These are smoke measurements, not a leak or FPS benchmark.

Final smoke pass on the production build recorded 1,013 ms to the first visible annotation, 2,241,965 transferred bytes and 17,328,164 reported heap bytes. The lab sequence ended with 39,358,861 reported heap bytes. Only the single-file preview embeds all arrays upfront. At 83,818,224 bytes it is best suited to desktop review. The dynamic site still has a 535 kB Three.js library chunk. Test constrained hardware and retained GPU memory before release.

## Project Infinity · local production builds

Single observations from the same managed Linux build host, Node 24, Vite preview on loopback, Playwright Chromium with SwiftShader, desktop 1440 × 900. Fresh contexts. The landmark metric is the first visible Deltoid button. The Resource Timing sums exclude the HTML navigation. Heap is the Chromium JS estimate and omits GPU allocation. Browser cache, CPU contention and JIT variance limit comparisons.

| View | First label | Resource bytes | Reported JS heap |
| --- | ---: | ---: | ---: |
| Baseline explorer at 0e3c2c1 | 1,039 ms | 2,241,965 | 18,483,108 |
| Final review explorer | 1,158 ms | 2,259,650 | 18,598,289 |
| Final review homepage | 1,156 ms | 2,209,656 | 28,956,510 |

The explorer took 119 ms longer in this sample. The new home transferred 32,309 fewer resource bytes than the previous entry and used more reported JS heap. The lab workflow measured 9,847,461 cumulative resource bytes and 42,174,424 bytes of JS heap after opening microscope planes and dental views. The initial page did not request HRA reference geometry, microscopy planes, the MRI, PDB structures or the molecular renderer. The complete dist tree is about 66 MiB. The standalone edition intentionally loads everything in one document.

Three.js and the lazy 3Dmol.js bundle exceed Vite’s 500 kB advisory before HTTP compression. The atlas retains the compressed full and overview buffers, bounded decoded-group cache, per-framebuffer pixel limits, demand-driven rendering, merged geometry and range-based picking. New HRA records use the same stream format. Model views dispose geometry and materials on replacement. The molecular viewer destroys its renderer on unmount. Surface construction can temporarily occupy the main thread. Benchmark decoding, repeated lab changes, picking latency and device memory on a physical Intel MacBook and midrange phone before choosing worker thresholds. A desktop emulator cannot establish those budgets.
